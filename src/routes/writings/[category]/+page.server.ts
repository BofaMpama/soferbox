import type { PageServerLoad } from './$types';
import { requestContentful } from '$lib/contentful';
import { error } from '@sveltejs/kit';
import { getAllEntries, getWritingPreview, getFeaturedImage } from '$lib/server/writings';

export const load: PageServerLoad = async ({ params, setHeaders }) => {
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

	if (!result.ok) {
		return {
			category: params.category,
			items: [],
			contentError: result.error
		};
	}

	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' });
	return {
		category: params.category,
		contentError: null,
		items: result.data.map((item) => ({
			id: item.sys.id,
			category: params.category,
			title: item.fields.title as string,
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
