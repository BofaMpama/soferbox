export type SavedWriting = { category: string; slug: string; title: string };
const KEY = 'soferbox:saved-writings:v1';
export const SAVED_EVENT = 'soferbox:saved-change';
const valid = (item: unknown): item is SavedWriting => {
	if (!item || typeof item !== 'object') return false;
	const x = item as SavedWriting;
	return ['poems', 'stories', 'blogs'].includes(x.category) && typeof x.slug === 'string' &&
		/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug) && typeof x.title === 'string';
};
export const writingKey = (item: Pick<SavedWriting, 'category' | 'slug'>) => item.category + '/' + item.slug;
export function readSaved(): SavedWriting[] {
	try {
		const items: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(items) ? items.filter(valid) : [];
	} catch { return []; }
}
export function toggleSaved(item: SavedWriting): boolean {
	if (!valid(item)) throw new Error('Invalid writing');
	const existing = readSaved();
	const key = writingKey(item);
	const isSaved = existing.some(entry => writingKey(entry) === key);
	const next = isSaved ? existing.filter(entry => writingKey(entry) !== key) : [item, ...existing].slice(0, 500);
	localStorage.setItem(KEY, JSON.stringify(next));
	window.dispatchEvent(new Event(SAVED_EVENT));
	return !isSaved;
}
