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

	let queryInput = $state('');
	$effect(() => { queryInput = fullSearch; });
		let savedOnly = $state(false);
	let savedKeys = $state<string[]>([]);
	let themeFromUrl = $derived(page.url.searchParams.get('theme') ?? '');
	let theme = $derived(themeFromUrl);
	let themes = $derived([...new Set([...items.flatMap(item => item.themes), ...(themeFromUrl ? [themeFromUrl] : [])])].sort((a,b) => a.localeCompare(b)));
	function refreshSaved() { savedKeys = readSaved().map(writingKey); }
	function selectTheme(value: string) {
		limit = 12;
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
			if (['', 'poems', 'stories', 'blogs'].includes(saved.selectedCategory)) selectedCategory = saved.selectedCategory;
			if (['newest', 'oldest', 'title'].includes(saved.sortOrder)) sortOrder = saved.sortOrder;
			if (Number.isInteger(saved.limit) && saved.limit >= 12 && saved.limit <= items.length + 12) limit = saved.limit;
		} catch { /* Storage is optional. */ }
		restored = true;
	});
	$effect(() => {
		const state = JSON.stringify({ selectedCategory, sortOrder, limit });
		if (restored) { try { sessionStorage.setItem(storageKey, state); } catch { /* Storage is optional. */ } }
	});
	function resetFilters() {
		queryInput = ''; selectedCategory = ''; sortOrder = 'newest'; savedOnly = false; limit = 12;
		void goto(page.url.pathname, { noScroll: true, keepFocus: true });
	}
	function submitSearch(event: SubmitEvent) {
		event.preventDefault();
		const next = new URL(page.url);
		const q = queryInput.trim();
		if (q) next.searchParams.set('q', q); else next.searchParams.delete('q');
		limit = 12;
		void goto(next, { noScroll: true, keepFocus: true });
	}

	const categoryNames: Record<string, string> = {
		poems: 'Poems',
		stories: 'Stories',
		blogs: 'Reflections'
	};

	const visibleItems = $derived.by(() => {
		return items
			.filter((item) => !activeCategory || item.category === activeCategory)
			.filter(item => !theme || item.themes.includes(theme))
			.filter(item => !savedOnly || savedKeys.includes(writingKey(item)))
			.slice()
			.sort((first, second) => {
				if (sortOrder === 'title') return first.title.localeCompare(second.title);
				const dateOrder = first.publishedDate.localeCompare(second.publishedDate);
				return sortOrder === 'oldest' ? dateOrder : -dateOrder;
			});
	});
</script>

<svelte:window onstorage={refreshSaved} />
<section class="archive-discovery" aria-label="Find a writing">
	<form class="archive-searchbar" method="GET" action={page.url.pathname} onsubmit={submitSearch}>
		{#if theme}<input type="hidden" name="theme" value={theme} />{/if}
		<label class="visually-hidden" for="archive-query">Search titles and full text</label>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>
		<input id="archive-query" name="q" type="search" bind:value={queryInput} placeholder="Search writings…" maxlength="120" />
		<button type="submit">Search</button>
	</form>
	<div class="archive-filterbar">
		<div class="archive-tabs" role="group" aria-label="Writing collection">
			{#if showCategoryFilter}
				<button type="button" aria-pressed={selectedCategory === ''} onclick={() => { selectedCategory = ''; limit = 12; }}>All</button>
				{#each Object.entries(categoryNames) as [category, name] (category)}
					<button type="button" aria-pressed={selectedCategory === category} onclick={() => { selectedCategory = category; limit = 12; }}>{name}</button>
				{/each}
			{/if}
			<button type="button" class="saved-tab" aria-pressed={savedOnly} onclick={() => { savedOnly = !savedOnly; limit = 12; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4Z"/></svg>Saved</button>
		</div>
		<div class="archive-options">
			{#if themes.length}<label class="archive-select"><span class="visually-hidden">Theme</span><select value={theme} onchange={event => selectTheme(event.currentTarget.value)}><option value="">All themes</option>{#each themes as tag (tag)}<option value={tag}>{tag}</option>{/each}</select></label>{/if}
			<label class="archive-select"><span class="visually-hidden">Sort writings</span><select bind:value={sortOrder} onchange={() => (limit = 12)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select></label>
		</div>
	</div>
</section>
<div class="archive-summary">
	<p class="archive-result-count" aria-live="polite">{visibleItems.length} {visibleItems.length === 1 ? 'writing' : 'writings'}{#if fullSearch} matching “{fullSearch}”{/if}</p>
	<div>
		{#if fullSearch || selectedCategory || theme || savedOnly || sortOrder !== 'newest'}<button class="archive-quiet-action" type="button" onclick={resetFilters}>Clear filters</button>{/if}
		<button class="archive-quiet-action" type="button" disabled={!visibleItems.length} onclick={randomWriting}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m4-4c1-2 2-4 4-4h3m-4-4 4 4-4 4"/></svg>Surprise me</button>
	</div>
</div>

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
		{selectedCategory || theme || savedOnly || fullSearch
			? 'No writings match those filters. Try another search.'
			: 'Nothing on this shelf just yet. Please check back soon.'}
	</p>
{/if}
