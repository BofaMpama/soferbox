import { getFeedEntries, xmlEscape as x, xmlResponse } from '$lib/server/feeds';
import { SITE_ORIGIN, publicUrl } from '$lib/site';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const entries = await getFeedEntries();
		const items = entries.slice(0, 30).map(entry => '<item><title>' + x(entry.title) + '</title><link>' + x(entry.url) + '</link><guid isPermaLink="true">' + x(entry.url) + '</guid><description>' + x(entry.description) + '</description><category>' + x(entry.category === 'blogs' ? 'Reflections' : entry.category) + '</category></item>');
		return xmlResponse('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>SoferBox</title><link>' + x(SITE_ORIGIN) + '</link><description>Poems, short stories and reflections by Bofa Mpama.</description><language>en</language><atom:link href="' + x(publicUrl('/rss.xml')) + '" rel="self" type="application/rss+xml"/>' + items.join('') + '</channel></rss>', 'application/rss+xml');
	} catch { return new Response('Feed temporarily unavailable', { status: 503, headers: { 'retry-after': '60', 'cache-control': 'no-store' } }); }
};
