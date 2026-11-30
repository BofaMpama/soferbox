import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const categories = new Set(['poems', 'stories', 'blogs']);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxRequestLength = 5000;

function getSupabaseConfig() {
	const supabaseUrl = env.SUPABASE_URL?.trim().replace(/\/+$/, '');
	const secretKey = env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim();

	if (!supabaseUrl || !secretKey) {
		console.error('Comments are not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.');
		return null;
	}

	try {
		const parsedUrl = new URL(supabaseUrl);
		const isLocalHttp =
			parsedUrl.protocol === 'http:' &&
			['localhost', '127.0.0.1', '[::1]'].includes(parsedUrl.hostname);
		if (parsedUrl.protocol !== 'https:' && !isLocalHttp) throw new Error('Invalid protocol');
	} catch {
		console.error('Comments are not configured. SUPABASE_URL must be a valid URL.');
		return null;
	}

	return { supabaseUrl, secretKey };
}

function isValidArticle(category: string, slug: string) {
	return categories.has(category) && slug.length <= 200 && slugPattern.test(slug);
}

function getHeaders(secretKey: string) {
	const headers: Record<string, string> = { apikey: secretKey, 'content-type': 'application/json' };
	// New opaque secret keys belong only in apikey; legacy JWT service-role keys also need a bearer header.
	if (secretKey.split('.').length === 3) headers.authorization = `Bearer ${secretKey}`;
	return headers;
}

async function logDatabaseFailure(operation: string, response: Response) {
	// Keep credentials, URLs, comment text and database error details out of logs.
	let code = 'unknown';
	try {
		const payload = await response.json();
		if (typeof payload?.code === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(payload.code)) code = payload.code;
	} catch { /* Non-JSON response. */ }
	console.error(`[comments] ${operation}: HTTP ${response.status}, code ${code}`);
}

function unavailable() {
	return json(
		{ error: 'Comments are temporarily unavailable. Please try again later.' },
		{
			status: 503,
			headers: { 'cache-control': 'no-store' }
		}
	);
}

export const GET: RequestHandler = async ({ params, fetch }) => {
	if (!isValidArticle(params.category, params.slug)) {
		return json({ error: 'Invalid writing page.' }, { status: 400 });
	}

	const config = getSupabaseConfig();
	if (!config) return unavailable();

	const query = new URLSearchParams({
		select: 'id,name,body,created_at',
		category: `eq.${params.category}`,
		slug: `eq.${params.slug}`,
		status: 'eq.approved',
		order: 'created_at.desc',
		limit: '100'
	});

	try {
		const response = await fetch(`${config.supabaseUrl}/rest/v1/comments?${query}`, {
			headers: getHeaders(config.secretKey),
			cache: 'no-store'
		});
		if (!response.ok) {
			await logDatabaseFailure('read', response);
			return unavailable();
		}

		return json(await response.json(), { headers: { 'cache-control': 'no-store' } });
	} catch (cause) {
		console.error('[comments] Read request failed:', cause instanceof Error ? cause.name : 'unknown');
		return unavailable();
	}
};

export const POST: RequestHandler = async ({ params, request, url, fetch, getClientAddress }) => {
	if (!isValidArticle(params.category, params.slug)) {
		return json({ error: 'Invalid writing page.' }, { status: 400 });
	}

	if (request.headers.get('origin') !== url.origin) {
		return json({ error: 'Comment submission was rejected.' }, { status: 403 });
	}

	const contentLength = Number(request.headers.get('content-length') ?? 0);
	if (contentLength > maxRequestLength) {
		return json({ error: 'Your comment is too long.' }, { status: 413 });
	}

	let requestBody: unknown;
	try {
		const rawBody = await request.text();
		if (rawBody.length > maxRequestLength) {
			return json({ error: 'Your comment is too long.' }, { status: 413 });
		}
		requestBody = JSON.parse(rawBody);
	} catch {
		return json({ error: 'Invalid comment submission.' }, { status: 400 });
	}

	if (!requestBody || typeof requestBody !== 'object') {
		return json({ error: 'Invalid comment submission.' }, { status: 400 });
	}

	const input = requestBody as Record<string, unknown>;
	if (typeof input.website === 'string' && input.website.trim()) {
		return json({ message: 'Thanks! Your comment is awaiting approval.' }, { status: 202 });
	}

	const name = typeof input.name === 'string' ? input.name.trim() : '';
	const body = typeof input.body === 'string' ? input.body.trim() : '';
	if (name.length < 1 || name.length > 60 || body.length < 1 || body.length > 2000) {
		return json(
			{ error: 'Enter a name (up to 60 characters) and a comment (up to 2,000 characters).' },
			{
				status: 400
			}
		);
	}

	const config = getSupabaseConfig();
	if (!config) return unavailable();

	try {
		// Opt in only after the database migration has been applied. Do not persist raw IP addresses.
		if (env.COMMENT_RATE_LIMIT_SECRET) {
			const encoder = new TextEncoder();
			const key = await crypto.subtle.importKey('raw', encoder.encode(env.COMMENT_RATE_LIMIT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
			const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(getClientAddress()));
			const fingerprint = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('');
			const limit = await fetch(`${config.supabaseUrl}/rest/v1/rpc/consume_comment_attempt`, {
				method: 'POST', headers: getHeaders(config.secretKey), body: JSON.stringify({ p_fingerprint: fingerprint })
			});
			if (!limit.ok) { await logDatabaseFailure('rate limit', limit); return unavailable(); }
			if (await limit.json() !== true) return json({ error: 'Too many comments. Please try again in a few minutes.' }, { status: 429, headers: { 'retry-after': '600', 'cache-control': 'no-store' } });
		}
		const response = await fetch(`${config.supabaseUrl}/rest/v1/comments`, {
			method: 'POST',
			headers: {
				...getHeaders(config.secretKey),
				prefer: 'return=minimal'
			},
			body: JSON.stringify({
				category: params.category,
				slug: params.slug,
				name,
				body,
				status: 'pending'
			})
		});
		if (!response.ok) {
			await logDatabaseFailure('insert', response);
			return unavailable();
		}
	} catch (cause) {
		console.error('[comments] Submission request failed:', cause instanceof Error ? cause.name : 'unknown');
		return unavailable();
	}

	return json(
		{ message: 'Thanks! Your comment is awaiting approval.' },
		{ status: 202, headers: { 'cache-control': 'no-store' } }
	);
};
