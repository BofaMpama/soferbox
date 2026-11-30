import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueRecommendations } from '../src/lib/writing-navigation.ts';
import { optimizedImage } from '../src/lib/utils/images.js';
const items = (...slugs) => slugs.map(slug => ({ slug }));
test('recommendations exclude current and adjacent writings, then deduplicate', () => {
	assert.deepEqual(uniqueRecommendations('hero', { older: {slug:'older'}, newer: {slug:'newer'} }, items('hero','older','newer','other','other','last')), items('other','last'));
});
test('hide redundant recommendations on a two-item shelf', () => {
	assert.deepEqual(uniqueRecommendations('hero', {older:{slug:'older'}}, items('older')), []);
});
test('recommendations are capped', () => {
	assert.equal(uniqueRecommendations('hero', {}, items('a','b','c','d','e')).length,4);
});
test('Contentful image optimization preserves existing URL query and leaves foreign hosts alone', () => {
	const url = new URL(optimizedImage('https://images.ctfassets.net/example/a.jpg?x=1', {width:320,format:'webp'}));
	assert.equal(url.searchParams.get('x'),'1');
	assert.equal(url.searchParams.get('w'),'320');
	assert.equal(url.searchParams.get('fm'),'webp');
	assert.equal(optimizedImage('https://example.com/a.jpg'),'https://example.com/a.jpg');
});
