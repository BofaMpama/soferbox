import type { Asset } from 'contentful';
import { getContentfulClient } from '$lib/contentful';

export async function getAllEntries(
	client: ReturnType<typeof getContentfulClient>,
	contentType: string
) {
	const items = [];
	let skip = 0;
	let total = Number.POSITIVE_INFINITY;

	while (skip < total) {
		const page = await client.getEntries({
			content_type: contentType,
			order: ['-sys.createdAt'],
			limit: 100,
			skip
		});
		items.push(...page.items);
		total = page.total;
		if (!page.items.length) break;
		skip += page.items.length;
	}

	return items;
}

function getLocalizedString(value: unknown): string | undefined {
	if (typeof value === 'string') return value;
	if (!value || typeof value !== 'object') return undefined;
	return Object.values(value).find(
		(localeValue): localeValue is string => typeof localeValue === 'string'
	);
}

export function getFeaturedImage(cover: unknown, title: string) {
	if (!cover || typeof cover !== 'object') return null;

	const asset = cover as Asset;
	const imageUrl = getLocalizedString(asset.fields?.file?.url);
	if (!imageUrl) return null;

	const details = asset.fields.file?.details?.image;
	return {
		url: imageUrl.startsWith('//') ? `https:${imageUrl}` : imageUrl,
		alt: getLocalizedString(asset.fields.description) || title,
		width: details?.width,
		height: details?.height
	};
}

function getExcerptText(value: unknown): string {
	if (typeof value === 'string') return value.replace(/\r\n?/g, '\n').trim();
	if (!value || typeof value !== 'object') return '';

	const node = value as { nodeType?: unknown; value?: unknown; content?: unknown };
	if (typeof node.value === 'string') return node.value.replace(/\r\n?/g, '\n');
	if (node.nodeType === 'hard-break') return '\n';
	if (!Array.isArray(node.content)) {
		return getLocalizedString(value)?.replace(/\r\n?/g, '\n').trim() ?? '';
	}

	const content = node.content.map(getExcerptText);
	if (node.nodeType === 'document') return content.join('\n\n');
	if (node.nodeType === 'unordered-list' || node.nodeType === 'ordered-list') {
		return content.join('\n');
	}
	return content.join('');
}

export function getExcerpt(value: unknown): string {
	return getExcerptText(value).trim();
}

export function getExcerptLine(value: unknown): string {
	return (
		getExcerpt(value)
			.split(/\r?\n/)
			.map((line) => line.replace(/\s+/g, ' ').trim())
			.find(Boolean) ?? ''
	);
}

function getRichTextValue(node: unknown): string {
	if (!node || typeof node !== 'object') return '';

	const richTextNode = node as { value?: unknown; content?: unknown };
	if (typeof richTextNode.value === 'string') return richTextNode.value;
	return Array.isArray(richTextNode.content)
		? richTextNode.content.map(getRichTextValue).join(' ')
		: '';
}

export function getReadingTime(body: unknown): number {
	const wordCount = getRichTextValue(body).trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(wordCount / 200));
}

/** Prefer an editorial excerpt; generate a concise preview when none is supplied. */
export function getWritingPreview(category: string, excerpt: unknown, body: unknown): string {
	if (category === 'poems') return getExcerptLine(excerpt) || getExcerptLine(body);
	const text = getExcerpt(excerpt) || getExcerpt(body);
	if (text.length <= 220) return text;
	const cut = text.slice(0, 220);
	return (cut.lastIndexOf(' ') > 0 ? cut.slice(0, cut.lastIndexOf(' ')) : cut) + '…';
}
