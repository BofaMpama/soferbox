
<script lang="ts">
	import '$lib/css/homepage.css';
	import Comments from '$lib/components/Comments.svelte';
	import type { PageData } from './$types';
	import { optimizedImage } from '$lib/utils/images';

	let { data }: { data: PageData } = $props();
	const article = $derived(data.article);
	const categoryLabel = $derived(data.category === 'blogs' ? 'reflections' : data.category);
	$effect(() => { data.canonicalUrl; shareStatus = ''; });
	let shareStatus = $state('');
	const articleSchema = $derived(article ? JSON.stringify({
		'@context': 'https://schema.org', '@type': 'Article',
		headline: article.title,
		description: article.excerpt || article.title,
		url: data.canonicalUrl,
		mainEntityOfPage: data.canonicalUrl,
		author: { '@type': 'Person', name: 'Bofa Mpama' },
		publisher: { '@type': 'Organization', name: 'SoferBox' },
		inLanguage: 'en', image: articleShareImageUrl
	}).replaceAll('<', '\\u003c') : '');

	const authorName = 'Bofa Mpama';

	function copyLinkWithFallback(): boolean {
		const input = document.createElement('textarea');
		input.value = data.canonicalUrl;
		input.setAttribute('readonly', '');
		input.style.position = 'fixed';
		input.style.opacity = '0';
		document.body.appendChild(input);
		input.select();

		try {
			return document.execCommand('copy');
		} finally {
			input.remove();
		}
	}

	async function copyLink(): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(data.canonicalUrl);
		} catch (error) {
			try {
				if (!copyLinkWithFallback()) throw error;
			} catch (fallbackError) {
				console.error('Failed to copy the writing link:', error, fallbackError);
				shareStatus = 'Could not copy the link. Copy the page URL from your browser instead.';
				return false;
			}
		}

		shareStatus = 'Link copied to clipboard.';
		return true;
	}

	async function sharePiece() {
		if (!navigator.share) {
			if (await copyLink()) {
				shareStatus = 'Sharing is unavailable here, so the link was copied instead.';
			}
			return;
		}

		const pieceTitle = article?.title ?? 'SoferBox';

		try {
			await navigator.share({
				title: `${pieceTitle} — By ${authorName} | SoferBox`,
				text: `Read "${pieceTitle}" by ${authorName} on SoferBox:\n${data.canonicalUrl}`
			});
			shareStatus = '';
		} catch (error) {
			if (error instanceof Error && error.name === 'AbortError') return;
			console.error('Failed to open the native share options:', error);
			shareStatus = 'Unable to open sharing options. You can copy the link instead.';
		}
	}

	const fallbackShareImageUrl = $derived(new URL('/SoferBox-OG.jpg', data.canonicalUrl).href);

	const articleShareImageUrl = $derived(
		optimizedImage(article?.coverImage?.url, { width: 1200, height: 630 }) ?? fallbackShareImageUrl
	);
</script>

<svelte:head>
	<title>
		{article
			? `${article.title} — By ${authorName} | SoferBox`
			: 'Writing unavailable — SoferBox'}
	</title>

	{#if article}
		<meta name="description" content={article.excerpt || article.title} />

		<meta
			property="og:title"
			content={`${article.title} — By ${authorName} | SoferBox`}
		/>
		<meta
			property="og:description"
			content={`${article.excerpt || article.title} — Written by ${authorName}.`}
		/>

		<meta
			name="twitter:title"
			content={`${article.title} — By ${authorName} | SoferBox`}
		/>
		<meta
			name="twitter:description"
			content={`${article.excerpt || article.title} — Written by ${authorName}.`}
		/>

		<meta property="og:type" content="article" />
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html `<script type="application/ld+json">${articleSchema}</script>`}
		<meta property="article:author" content={authorName} />
	{/if}

	<meta property="og:image:width" content={article?.coverImage ? "1200" : "1734"} />
	<meta property="og:image:height" content={article?.coverImage ? "630" : "907"} />
	<meta property="og:image" content={articleShareImageUrl} />
	<meta property="og:image:secure_url" content={articleShareImageUrl} />
	<meta property="og:image:alt" content={article?.coverImage?.alt ?? 'SoferBox'} />
	<meta name="twitter:image" content={articleShareImageUrl} />
	<meta name="twitter:image:alt" content={article?.coverImage?.alt ?? 'SoferBox'} />
	<meta property="og:url" content={data.canonicalUrl} />
</svelte:head>

<main class="article-shell">
	<a class="article-back" href={`/writings/${data.category}`}>
		← Back to {categoryLabel}
	</a>

	{#if data.contentError}
		<p class="content-notice" role="status">{data.contentError}</p>
	{:else if article}
		<time class="article-date" datetime={article.publishedDate}>
			{new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(
				new Date(article.publishedDate)
			)}
		</time>

		{#if data.category !== 'poems'}<span class="article-reading-time">{article.readingTime} min read</span>{/if}

		<h1>{article.title}</h1>

		<p class="article-author">
			By <span>{authorName}</span>
		</p>

		<!-- The excerpt is used for discovery and sharing; the full writing begins below. -->

		{#if article.coverImage}
			<img
				class="article-feature-image"
				width={article.coverImage.width}
				height={article.coverImage.height}
				src={optimizedImage(article.coverImage.url, { width: 800, format: 'webp' })}
				srcset="
					{optimizedImage(article.coverImage.url, { width: 480, format: 'webp' })} 480w,
					{optimizedImage(article.coverImage.url, { width: 800, format: 'webp' })} 800w,
					{optimizedImage(article.coverImage.url, { width: 1200, format: 'webp' })} 1200w
				"
				sizes="(max-width: 800px) 100vw, 800px"
				alt={article.coverImage.alt ?? article.title}
				loading="lazy"
			/>
		{/if}

		<article class="article-body" class:poetry={data.category === 'poems'}>
			<!-- Sanitized Contentful rich text is the only HTML rendered here. -->
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html article.body}
		</article>

		<section class="share-section" aria-label="Share this writing">
			<h2>Share this piece</h2>

			<button class="share-link" type="button" onclick={sharePiece}>
				<svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true">
					<circle cx="18" cy="5" r="3" />
					<circle cx="6" cy="12" r="3" />
					<circle cx="18" cy="19" r="3" />
					<path d="m8.7 10.6 6.6-4.2m-6.6 7 6.6 4.2" />
				</svg>
				<span>Share this piece</span>
			</button>

			<button class="share-link" type="button" onclick={copyLink}>
				<svg class="copy-icon" viewBox="0 0 24 24" aria-hidden="true">
					<rect x="8" y="8" width="12" height="13" rx="1.5" />
					<path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
				</svg>
				<span>Copy link</span>
			</button>

			{#if shareStatus}
				<p class="share-status" role="status">{shareStatus}</p>
			{/if}
		</section>

		{#key `${data.category}/${article.slug}`}
			<Comments category={data.category} slug={article.slug} />
		{/key}

		{#await data.adjacent then adjacent}
			{#if adjacent.older || adjacent.newer}
				<nav class="article-neighbors" aria-label="Previous and next writings">
					{#if adjacent.older}<a href={`/writings/${data.category}/${adjacent.older.slug}`}><span>← Older writing</span><strong>{adjacent.older.title}</strong></a>{/if}
					{#if adjacent.newer}<a href={`/writings/${data.category}/${adjacent.newer.slug}`}><span>Newer writing →</span><strong>{adjacent.newer.title}</strong></a>{/if}
				</nav>
			{/if}
		{/await}

		{#await data.relatedItems then relatedItems}
		{#if relatedItems.length}
			<section class="related-section">
				<h2>More from this shelf</h2>

				<div class="related-list">
					{#each relatedItems as item (item.slug)}
						<a href={`/writings/${data.category}/${item.slug}`}>
							<div class="related-copy">
								<strong>{item.title}</strong>
								{#if item.excerpt}
									<span>{item.excerpt}</span>
								{/if}
							</div>
							<span aria-hidden="true">↗</span>
						</a>
					{/each}
				</div>
			</section>
		{/if}
		{/await}
	{/if}
</main>
