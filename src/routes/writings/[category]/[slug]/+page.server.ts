import type { PageServerLoad } from './$types';
import { requestContentful } from '$lib/contentful';
import { documentToHtmlString } from '@contentful/rich-text-html-renderer';
import type { Document } from '@contentful/rich-text-types';
import sanitizeHtml from 'sanitize-html';
import { error } from '@sveltejs/kit';
import { publicUrl } from '$lib/site';
import { getWritingPreview, getFeaturedImage, getReadingTime, getAudioRecording, getExcerpt, getThemes } from '$lib/server/writings';

type RichTextNode = {
	nodeType?: string;
	value?: string;
	content?: RichTextNode[];
};

function richTextToPlainHtml(document: Document): string {
	const escapeHtml = (value: string) =>
		value
			.replaceAll('&', '&amp;')
			.replaceAll('<', '&lt;')
			.replaceAll('>', '&gt;')
			.replace(/\r\n?|\n/g, '<br/>');
	const getText = (node: unknown): string => {
		if (!node || typeof node !== 'object') return '';

		const richTextNode = node as RichTextNode;
		if (typeof richTextNode.value === 'string') return richTextNode.value;
		if (richTextNode.nodeType === 'hard-break') return '\n';
		return Array.isArray(richTextNode.content) ? richTextNode.content.map(getText).join('') : '';
	};

	return (Array.isArray(document.content) ? document.content : [])
		.map((node) => getText(node))
		.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
		.join('');
}

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
	const contentTypes = new Map([
		['poems', 'poem'],
		['stories', 'story'],
		['blogs', 'blog']
	]);
	const contentType = contentTypes.get(params.category);

	if (!contentType) {
		error(404, 'Writing not found');
	}

	const result = await requestContentful((client) =>
		client.getEntries({ content_type: contentType, 'fields.slug': params.slug, limit: 1 })
	);
	if (!result.ok) error(503, result.error);
	const item = result.data.items[0];
	if (!item) error(404, 'Writing not found');

	// Recommendations are optional and streamed separately from the article.
	const relatedItems = requestContentful((client) => client.getEntries({
		content_type: contentType,
		order: ['-sys.createdAt'],
		'fields.slug[ne]': params.slug,
		limit: 6
	})).then((related) => related.ok ? related.data.items.map((entry) => ({
		title: entry.fields.title as string,
		slug: entry.fields.slug as string,
		excerpt: getWritingPreview(params.category, entry.fields.excerpt, entry.fields.body)
	})) : []);
	const adjacent = Promise.all([
		requestContentful((client) => client.getEntries({
			content_type: contentType, 'sys.createdAt[lt]': item.sys.createdAt,
			order: ['-sys.createdAt'], limit: 1
		})),
		requestContentful((client) => client.getEntries({
			content_type: contentType, 'sys.createdAt[gt]': item.sys.createdAt,
			order: ['sys.createdAt'], limit: 1
		}))
	]).then(([older, newer]) => {
		const toLink = (entry: typeof item | undefined) => entry ? ({
			title: entry.fields.title as string, slug: entry.fields.slug as string
		}) : null;
		return { older: toLink(older.ok ? older.data.items[0] : undefined), newer: toLink(newer.ok ? newer.data.items[0] : undefined) };
	});
	const navigation = Promise.all([adjacent, relatedItems]).then(([neighbors, recommendations]) => {
		const seen = new Set([params.slug, neighbors.older?.slug, neighbors.newer?.slug]);
		const related = recommendations.filter((entry) => {
			if (!entry.slug || seen.has(entry.slug)) return false;
			seen.add(entry.slug);
			return true;
		}).slice(0, 4);
		return { ...neighbors, related };
	});
	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' });

	const body = item.fields.body as Document | undefined;
	let renderedBody = '';
	if (body) {
		try {
			renderedBody = documentToHtmlString(body, {
				preserveWhitespace: true,
				stripEmptyTrailingParagraph: true
			});
		} catch (cause) {
			console.error(`Failed to render Contentful rich text for "${params.slug}":`, cause);
			renderedBody = richTextToPlainHtml(body);
		}
	}

	return {
		category: params.category,
		canonicalUrl: publicUrl(url.pathname),
		contentError: null,
		article: {
			title: item.fields.title as string,
			coverImage: getFeaturedImage(
				item.fields.coverImage ?? item.fields.cover,
				item.fields.title as string
			),
			readingTime: getReadingTime(body),
			audio: getAudioRecording(item.fields.audioRecording),
			authorNote: getExcerpt(item.fields.authorNote),
			themes: getThemes(item.fields.themes),
			body: sanitizeHtml(renderedBody, {
				allowedTags: [
					'p',
					'br',
					'hr',
					'h1',
					'h2',
					'h3',
					'h4',
					'h5',
					'h6',
					'strong',
					'em',
					'b',
					'i',
					'u',
					's',
					'ol',
					'ul',
					'li',
					'blockquote',
					'a',
					'sup',
					'sub'
				],
				allowedAttributes: {
					a: ['href']
				},
				allowedSchemes: ['http', 'https', 'mailto']
			}),
			slug: item.fields.slug as string,
			publishedDate: item.sys.createdAt,
			excerpt: getWritingPreview(params.category, item.fields.excerpt, body)
		},
		navigation
	};
};
