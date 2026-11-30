import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { requestContentful } from '$lib/contentful';
import { getAllEntries, getWritingPreview, getFeaturedImage, getThemes, getExcerpt } from '$lib/server/writings';

const categories = [
	['poems', 'poem'],
	['stories', 'story'],
	['blogs', 'blog']
] as const;

export const load: PageServerLoad = async ({ setHeaders, url }) => {
	const fullSearch = (url.searchParams.get('q') ?? '').trim().slice(0, 120);
	const matches = (body: unknown, title: unknown, excerpt: unknown) => !fullSearch || (String(title ?? '') + ' ' + getExcerpt(excerpt) + ' ' + getExcerpt(body)).toLocaleLowerCase().includes(fullSearch.toLocaleLowerCase());
	const results = await Promise.all(
		categories.map(async ([category, contentType]) => ({
			category,
			result: await requestContentful((client) => getAllEntries(client, contentType))
		}))
	);
	const failed = results.find(({ result }) => !result.ok);
	if (results.every(({ result }) => !result.ok)) error(503, 'The archive is temporarily unavailable.');

	if (!failed) setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' });
	return {
		fullSearch,
		contentError: failed ? 'Some collections are temporarily unavailable. Available writings are shown below.' : null,
		items: results.flatMap(({ category, result }) =>
			result.ok
				? result.data.filter(item => matches(item.fields.body, item.fields.title, item.fields.excerpt)).map((item) => ({
						id: item.sys.id,
						category,
						title: item.fields.title as string,
						themes: getThemes(item.fields.themes),
						slug: item.fields.slug as string,
						publishedDate: item.sys.createdAt,
						excerpt: getWritingPreview(category, item.fields.excerpt, item.fields.body),
						coverImage: getFeaturedImage(
							item.fields.coverImage ?? item.fields.cover,
							item.fields.title as string
						)
					}))
				: []
		)
	};
};
