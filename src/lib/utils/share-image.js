/** One deterministic, crawler-compatible image for each writing or site page. */
export const DEFAULT_SHARE_PATH = '/brand/share-v2.png';
export function getShareImage(cover, origin) {
	const fallback = { url: new URL(DEFAULT_SHARE_PATH, origin).href, type: 'image/png', width: 1200, height: 630, alt: 'SoferBox — the manuscript archive' };
	if (!cover?.url) return fallback;
	try {
		const url = new URL(cover.url.startsWith('//') ? 'https:' + cover.url : cover.url);
		if (url.protocol !== 'https:' || !['images.ctfassets.net', 'images.contentful.com'].includes(url.hostname)) return fallback;
		// Keep the entire editorial image, including lettering on portrait covers.
		for (const key of ['w','h','fit','fm','q','bg','f','r','fl']) url.searchParams.delete(key);
		for (const [key,value] of Object.entries({ w:'1200', h:'630', fit:'pad', fm:'jpg', q:'85', bg:'rgb:f2eedf' })) url.searchParams.set(key,value);
		return { url: url.href, type: 'image/jpeg', width: 1200, height: 630, alt: cover.alt || 'Featured writing image' };
	} catch { return fallback; }
}
