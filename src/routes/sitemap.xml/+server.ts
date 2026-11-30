import { getFeedEntries, xmlEscape, xmlResponse } from '$lib/server/feeds';
import { publicUrl } from '$lib/site';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const entries = await getFeedEntries();
		const pages = ['/', '/about', '/contact', '/writings', '/writings/poems', '/writings/stories', '/writings/blogs'];
		const staticUrls = pages.map(path => '<url><loc>' + xmlEscape(publicUrl(path)) + '</loc></url>');
		const writingUrls = entries.map(entry => '<url><loc>' + xmlEscape(entry.url) + '</loc><lastmod>' + xmlEscape(entry.updated) + '</lastmod></url>');
		return xmlResponse('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + [...staticUrls, ...writingUrls].join('') + '</urlset>');
	} catch { return new Response('Sitemap temporarily unavailable', { status: 503, headers: { 'retry-after': '60', 'cache-control': 'no-store' } }); }
};
