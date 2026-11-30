import { requestContentful } from '$lib/contentful';
import { getAllEntries, getWritingPreview } from '$lib/server/writings';
import { publicUrl } from '$lib/site';

const shelves = [['poems', 'poem'], ['stories', 'story'], ['blogs', 'blog']] as const;
export const xmlEscape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char] ?? char));

export async function getFeedEntries() {
	const groups = await Promise.all(shelves.map(async ([category, type]) => {
		const result = await requestContentful(client => getAllEntries(client, type));
		if (!result.ok) throw new Error('Collection unavailable');
		return result.data.flatMap(entry => {
			const { title, slug, excerpt, body } = entry.fields;
			if (typeof title !== 'string' || typeof slug !== 'string' || !slug) return [];
			return [{ title, category, url: publicUrl('/writings/' + category + '/' + encodeURIComponent(slug)),
				updated: entry.sys.updatedAt, description: getWritingPreview(category, excerpt, body) }];
		});
	}));
	return groups.flat().sort((a,b) => b.updated.localeCompare(a.updated));
}

export function xmlResponse(xml: string, type = 'application/xml') {
	return new Response('<?xml version="1.0" encoding="UTF-8"?>\n' + xml, { headers: { 'content-type': type + '; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' } });
}
