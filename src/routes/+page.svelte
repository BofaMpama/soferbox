<script lang="ts">
	import '$lib/css/homepage.css';
	import writingsData from '$lib/data/writings.json';
	import type { PageData } from './$types';
	import { optimizedImage } from '$lib/utils/images';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>SoferBox — a home for words worth keeping</title>
	<meta
		name="description"
		content="Poems, short stories and reflections by Bofa Mpama — gathered in one little corner of the internet."
	/>
</svelte:head>

<main>
	<section class="hero">
		<div class="hero-copy">
			<p class="hero-definition">
				<span class="hero-definition-heading">
					<span class="hero-pronunciation">/soˈfɛr/</span>
					<span class="hero-part-of-speech">NOUN</span>
				</span>
				<span class="hero-definition-text">a scribe or writer; one who records by hand</span>
			</p>
			<h1>In this place <span>my words are kept.</span></h1>
			<p class="hero-description">
				This is my virtual box, a collection of poems, stories and reflections. I'm glad to share
				these works with you.
			</p>
			<a class="button-link" href="/writings" data-sveltekit-preload-data="tap">
				Open the box <span aria-hidden="true">↗</span>
			</a>
		</div>
		<div class="hero-art" aria-hidden="true">
			<div class="archive-sheet archive-sheet-back"></div>
			<div class="archive-sheet archive-cover">
				<span class="archive-cover-kicker">SOFERBOX / ARCHIVE</span>
				<span class="archive-cover-title">Words<br />worth<br /><em>keeping.</em></span>
				<span class="archive-cover-rule"></span>
				<span class="archive-cover-meta">POEMS · STORIES · REFLECTIONS</span>
			</div>
			<span class="archive-stamp">OPEN<br />EDITION <b>01</b></span>
			<span class="archive-caption">Collected with care / Est. 2020</span>
		</div>
	</section>

	<section class="intro-band">
		<div>
			<p class="section-kicker">A note from the author</p>
			<h2>Faith has a way of <span>finding its voice.</span></h2>
		</div>
		<div class="intro-copy">
			<p>
				My name’s Bofa. I’m a Christian whose faith struggles to remain silent. This is the digital
				scroll where I give expression to the thoughts, beliefs, convictions and ideas that dwell
				within me.
			</p>
			<a class="text-link" href="/about">A little more about me <span aria-hidden="true">→</span></a
			>
		</div>
	</section>

	<section class="archive-section">
		<div class="section-heading">
			<div>
				<p class="section-kicker">Browse the collection</p>
				<h2>Three ways into the box.</h2>
			</div>
			<a class="text-link" href="/writings"
				>Explore all writings <span aria-hidden="true">→</span></a
			>
		</div>
		<div class="archive-grid">
			{#each writingsData as info, index (info.title)}
				<a class="archive-card" href={info.link} data-sveltekit-preload-data="tap">
					<span class="archive-number">0{index + 1} / COLLECTION</span>
					<div>
						<h3>{info.title}</h3>
						<p>{info.description}</p>
					</div>
					<span class="archive-arrow" aria-hidden="true">↗</span>
				</a>
			{/each}
		</div>
	</section>

	{#if data.contentError}<p class="content-notice homepage-notice" role="status">{data.contentError}</p>{/if}
	<section class="recent-section">
		<div class="section-heading">
			<div>
				<p class="section-kicker">Fresh from the page</p>
				<h2>Recent poems.</h2>
			</div>
			<a class="text-link" href="/writings/poems" data-sveltekit-preload-data="tap"
				>All poems <span aria-hidden="true">→</span></a
			>
		</div>
		{#if data.poems.length}
			<div class="poem-list">
				{#each data.poems as poem (poem.slug)}
					<a class="poem-row" href={`/writings/poems/${poem.slug}`}>
						<div class="poem-row-copy">
							<h3>{poem.title}</h3>
							{#if poem.excerpt}<p>{poem.excerpt}</p>{/if}
						</div>
						<span aria-hidden="true">↗</span>
					</a>
				{/each}
			</div>
		{:else if !data.poemLoadFailed}
			<p class="empty-note">New poems are on their way. Check back soon.</p>
		{/if}
	</section>
<section class="stories-section">
	<div class="section-heading">
		<p class="section-kicker">Truth and fiction intertwined</p>
		<h2>Short stories I’ve been writing…</h2>
		<a class="text-link" href="/writings/stories" data-sveltekit-preload-data="tap"
			>See every story <span aria-hidden="true">→</span></a
		>
	</div>
	{#if data.stories.length}
		<div class="story-list">
			{#each data.stories as story (story.slug)}
				<a class="story-card" href={`/writings/stories/${story.slug}`}>
					{#if story.coverImage}
						<img
						src={optimizedImage(story.coverImage.url, { width: 640, format: 'webp' })}
						srcset={`${optimizedImage(story.coverImage.url, { width: 320, format: 'webp' })} 320w, ${optimizedImage(story.coverImage.url, { width: 640, format: 'webp' })} 640w`}
						sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 360px"
						width={story.coverImage.width}
						height={story.coverImage.height}
						alt={story.coverImage.alt}
						loading="lazy"
					/>
					{:else if !data.storyLoadFailed}
						<span class="story-placeholder" aria-hidden="true">
							<span class="story-placeholder-label">SOFERBOX / FICTION</span>
							<span class="story-placeholder-glyph">“</span>
							<span class="story-placeholder-rule"></span>
						</span>
					{/if}
					<h3>{story.title}</h3>
				</a>
			{/each}
		</div>
	{:else if !data.storyLoadFailed}
		<p class="empty-note">The next story is still taking shape.</p>
	{/if}
</section>

<section class="blog-section">
	<div class="section-heading">
		<div>
			<p class="section-kicker">Notes from the journey</p>
			<h2>Read my mind.</h2>
		</div>
		<a class="text-link" href="/writings/blogs" data-sveltekit-preload-data="tap"
			>All reflections <span aria-hidden="true">→</span></a
		>
	</div>
	{#if data.blogs.length}
		<div class="blog-grid">
			{#each data.blogs as blog (blog.slug)}
				<a class="blog-card" href={`/writings/blogs/${blog.slug}`}>
					{#if blog.coverImage}
						<img
						src={optimizedImage(blog.coverImage.url, { width: 640, format: 'webp' })}
						srcset={`${optimizedImage(blog.coverImage.url, { width: 320, format: 'webp' })} 320w, ${optimizedImage(blog.coverImage.url, { width: 640, format: 'webp' })} 640w`}
						sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 360px"
						width={blog.coverImage.width}
						height={blog.coverImage.height}
						alt={blog.coverImage.alt}
						loading="lazy"
					/>
					{/if}
					<h3>{blog.title}</h3>
					{#if blog.excerpt}<p>{blog.excerpt}</p>{/if}
					<span>Read the reflection →</span>
				</a>
			{/each}
		</div>
	{:else if !data.blogLoadFailed}
		<p class="empty-note">A new reflection will be here soon.</p>
	{/if}
</section>
</main>
