import type { PageServerLoad } from './$types';
import { requestContentful } from '$lib/contentful';
import { error } from '@sveltejs/kit';
import { getAllEntries, getWritingPreview, getFeaturedImage, getThemes, getExcerpt } from '$lib/server/writings';

export const load: PageServerLoad = async ({ params, setHeaders, url }) => {
	const fullSearch = (url.searchParams.get('q') ?? '').trim().slice(0, 120);
	const matches = (body: unknown, title: unknown, excerpt: unknown) => !fullSearch || (String(title ?? '') + ' ' + getExcerpt(excerpt) + ' ' + getExcerpt(body)).toLocaleLowerCase().includes(fullSearch.toLocaleLowerCase());
	const contentTypes = new Map([
		['poems', 'poem'],
		['stories', 'story'],
		['blogs', 'blog']
	]);
	const contentType = contentTypes.get(params.category);

	if (!contentType) {
		error(404, 'Writing category not found');
	}

	const result = await requestContentful((client) => getAllEntries(client, contentType));

	if (!result.ok) error(503, result.error);

	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' });
	return {
		fullSearch,
		category: params.category,
		contentError: null,
		items: result.data.filter(item => matches(item.fields.body, item.fields.title, item.fields.excerpt)).map((item) => ({
			id: item.sys.id,
			category: params.category,
			title: item.fields.title as string,
						themes: getThemes(item.fields.themes),
			slug: item.fields.slug as string,
			publishedDate: item.sys.createdAt,
			excerpt: getWritingPreview(params.category, item.fields.excerpt, item.fields.body),
			coverImage: getFeaturedImage(
				item.fields.coverImage ?? item.fields.cover,
				item.fields.title as string
			)
		}))
	};
};
