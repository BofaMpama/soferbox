<script lang="ts">
	import '$lib/css/homepage.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { readSaved, writingKey } from '$lib/bookmarks';
	import { optimizedImage } from '$lib/utils/images';

	type WritingItem = {
		id: string;
		title: string;
		slug: string;
		publishedDate: string;
		excerpt: string;
		themes: string[];
		category: string;
		coverImage: { url: string; alt: string; width?: number; height?: number } | null;
	};

	let {
		items,
		initialCategory = '',
		showCategoryFilter = false,
		fullSearch = ''
	}: {
		items: WritingItem[];
		initialCategory?: string;
		showCategoryFilter?: boolean;
		fullSearch?: string;
	} = $props();

	let searchTerm = $state('');
	let selectedTheme = $state<string | null>(null);
	let savedOnly = $state(false);
	let savedKeys = $state<string[]>([]);
	let themeFromUrl = $derived(page.url.searchParams.get('theme') ?? '');
	let theme = $derived(selectedTheme ?? themeFromUrl);
	let themes = $derived([...new Set([...items.flatMap(item => item.themes), ...(themeFromUrl ? [themeFromUrl] : [])])].sort((a,b) => a.localeCompare(b)));
	function refreshSaved() { savedKeys = readSaved().map(writingKey); }
	function selectTheme(value: string) {
		selectedTheme = value; limit = 12;
		if (themeFromUrl || value) {
			const next = new URL(page.url); next.searchParams.delete('theme');
			if (value) next.searchParams.set('theme', value);
			void goto(next, { keepFocus: true, noScroll: true, replaceState: true });
		}
	}
	function randomWriting() {
		if (!visibleItems.length) return;
		const item = visibleItems[Math.floor(Math.random() * visibleItems.length)];
		void goto(`/writings/${item.category}/${item.slug}`);
	}
	onMount(refreshSaved);
	let selectedCategory = $state('');
	let sortOrder = $state('newest');
	let limit = $state(12);
	let restored = $state(false);
	const storageKey = $derived(`soferbox:archive:${initialCategory || 'all'}`);
	const activeCategory = $derived(initialCategory || selectedCategory);
	onMount(() => {
		try {
			const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? '{}');
			if (typeof saved.searchTerm === 'string') searchTerm = saved.searchTerm;
			if (['', 'poems', 'stories', 'blogs'].includes(saved.selectedCategory)) selectedCategory = saved.selectedCategory;
			if (['newest', 'oldest', 'title'].includes(saved.sortOrder)) sortOrder = saved.sortOrder;
			if (Number.isInteger(saved.limit) && saved.limit >= 12 && saved.limit <= items.length + 12) limit = saved.limit;
		} catch { /* Storage is optional. */ }
		restored = true;
	});
	$effect(() => {
		const state = JSON.stringify({ searchTerm, selectedCategory, sortOrder, limit });
		if (restored) { try { sessionStorage.setItem(storageKey, state); } catch { /* Storage is optional. */ } }
	});
	function resetFilters() { searchTerm = ''; selectedCategory = ''; sortOrder = 'newest'; savedOnly = false; selectTheme(''); limit = 12; }

	const categoryNames: Record<string, string> = {
		poems: 'Poems',
		stories: 'Stories',
		blogs: 'Reflections'
	};

	const visibleItems = $derived.by(() => {
		const query = searchTerm.trim().toLocaleLowerCase();
		return items
			.filter((item) => !activeCategory || item.category === activeCategory)
			.filter(item => !theme || item.themes.includes(theme))
			.filter(item => !savedOnly || savedKeys.includes(writingKey(item)))
			.filter(
				(item) => !query || `${item.title} ${item.excerpt}`.toLocaleLowerCase().includes(query)
			)
			.slice()
			.sort((first, second) => {
				if (sortOrder === 'title') return first.title.localeCompare(second.title);
				const dateOrder = first.publishedDate.localeCompare(second.publishedDate);
				return sortOrder === 'oldest' ? dateOrder : -dateOrder;
			});
	});
</script>

<svelte:window onstorage={refreshSaved} />
<form class="full-search" method="GET" action={page.url.pathname}>
	{#if theme}<input type="hidden" name="theme" value={theme} />{/if}
	<label for="full-search-query">Search within the writings</label>
	<div><input id="full-search-query" name="q" type="search" value={fullSearch} placeholder="Find a word or phrase in the full text…" maxlength="120" /><button class="reading-tool" type="submit">Search text</button>{#if fullSearch}<a href={page.url.pathname}>Clear text search</a>{/if}</div>
</form>
{#if fullSearch}<p class="archive-result-count">Full-text results for “{fullSearch}”</p>{/if}
<div class="archive-controls">
	<label>
		<span>Search titles and excerpts</span>
		<input bind:value={searchTerm} oninput={() => (limit = 12)} type="search" placeholder="Search writings…" />
	</label>
	{#if showCategoryFilter}
		<label>
			<span>Collection</span>
			<select bind:value={selectedCategory} onchange={() => (limit = 12)}>
				<option value="">All collections</option>
				{#each Object.entries(categoryNames) as [category, name] (category)}
					<option value={category}>{name}</option>
				{/each}
			</select>
		</label>
	{/if}
	<label>
		<span>Sort by</span>
		<select bind:value={sortOrder} onchange={() => (limit = 12)}>
			<option value="newest">Newest first</option>
			<option value="oldest">Oldest first</option>
			<option value="title">Title</option>
		</select>
	</label>
</div>
<div class="archive-extra-controls">
	{#if themes.length}<label>Theme <select value={theme} onchange={event => selectTheme(event.currentTarget.value)}><option value="">All themes</option>{#each themes as tag (tag)}<option value={tag}>{tag}</option>{/each}</select></label>{/if}
	<button class="reading-tool" type="button" aria-pressed={savedOnly} onclick={() => { savedOnly = !savedOnly; limit = 12; }}>{savedOnly ? '✓ Saved only' : 'Saved writings'}</button>
	<button class="reading-tool" type="button" disabled={!visibleItems.length} onclick={randomWriting}>Open at random ↗</button>
</div>
{#if searchTerm || selectedCategory || theme || savedOnly || sortOrder !== 'newest'}<button type="button" class="archive-reset" onclick={resetFilters}>Clear filters</button>{/if}

<p class="archive-result-count" aria-live="polite">
	{visibleItems.length}
	{visibleItems.length === 1 ? 'piece' : 'pieces'}
</p>

{#if visibleItems.length}
	<div class="writing-grid">
		{#each visibleItems.slice(0, limit) as item (item.id)}
			<a class="writing-card" href={`/writings/${item.category}/${item.slug}`}>
				{#if item.coverImage}
					<img
						class="writing-card-image"
						src={optimizedImage(item.coverImage.url, { width: 640, format: 'webp' })}
						width={item.coverImage.width}
						height={item.coverImage.height}
						srcset={`${optimizedImage(item.coverImage.url, { width: 320, format: 'webp' })} 320w, ${optimizedImage(item.coverImage.url, { width: 640, format: 'webp' })} 640w`}
						sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 360px"
						alt={item.coverImage.alt}
						loading="lazy"
					/>
				{/if}
				<time datetime={item.publishedDate}>
					{new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(
						new Date(item.publishedDate)
					)}
				</time>
				{#if showCategoryFilter}<span class="writing-card-category"
						>{categoryNames[item.category]}</span
					>{/if}
				<h2>{item.title}</h2>
				{#if item.excerpt}<p>{item.excerpt}</p>{/if}
				<span class="writing-card-link">Read this piece <span aria-hidden="true">↗</span></span>
			</a>
		{/each}
	</div>
	{#if visibleItems.length > limit}<button type="button" class="archive-load-more" onclick={() => (limit += 12)}>Show more writings ({visibleItems.length - limit} remaining)</button>{/if}
{:else}
	<p class="empty-note">
		{searchTerm || selectedCategory || theme || savedOnly || fullSearch
			? 'No writings match those filters. Try another search.'
			: 'Nothing on this shelf just yet. Please check back soon.'}
	</p>
{/if}
