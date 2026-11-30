<script lang="ts">
	import '$lib/css/homepage.css';
	import WritingArchive from '$lib/components/WritingArchive.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const shelves = {
		poems: { title: 'Poems', number: '01', description: 'Words gathered in verse, with room for rhythm and silence.' },
		stories: { title: 'Short Stories', number: '02', description: 'Truth and fiction intertwined in stories worth telling.' },
		blogs: { title: 'Reflections', number: '03', description: 'Thoughts, convictions and questions that found their way to the page.' }
	} as const;
	const shelf = $derived(shelves[data.category as keyof typeof shelves]);
</script>

<svelte:head>
	<title>{shelf.title} — SoferBox</title>
	<meta name="description" content={`Browse ${shelf.title.toLowerCase()} from the SoferBox collection.`} />
</svelte:head>

<main>
<section class="page-hero">
	<div class="page-hero-copy">
		<p class="section-kicker">SoferBox / Shelf {shelf.number}</p>
		<h1>{shelf.title}</h1>
		<p>{shelf.description}</p>
	</div>
	<div class="collection-art" aria-hidden="true">
		<div class="collection-paper"></div>
		<div class="collection-cover">
			<span class="collection-cover-kicker">SOFERBOX / FIELD NOTES</span>
			<strong>{shelf.title}</strong>
			<span class="collection-cover-rule"></span>
			<span class="collection-cover-meta">WORDS GATHERED WITH CARE</span>
		</div>
		<span class="collection-seal">OPEN<br />SHELF <b>{shelf.number}</b></span>
		<span class="collection-caption">A living collection</span>
	</div>
</section>

<div class="writing-page">
	{#if data.contentError}
		<p class="content-notice" role="status">{data.contentError}</p>
	{:else}
		{#key data.category}<WritingArchive items={data.items} fullSearch={data.fullSearch} initialCategory={data.category} />{/key}
	{/if}
</div>
</main>
