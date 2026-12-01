<script lang="ts">
	import '../app.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import favicon from '$lib/assets/SB-FAVICON.png';
	import RetroHeader from './RetroHeader.svelte';
	import Footer from './Footer.svelte';
	import SocialImage from '$lib/components/SocialImage.svelte';
	import { getShareImage } from '$lib/utils/share-image';
	import { dev } from '$app/environment';
	import { publicUrl, SITE_ORIGIN } from '$lib/site';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	injectAnalytics({ mode: dev ? 'development' : 'production' });

	let { children } = $props();
	let isNavigating = $state(false);
	let defaultShareImage = $derived(getShareImage(null, page.url.origin));
	let canonicalUrl = $derived(publicUrl(page.url.pathname));
	let hasArticleShareImage = $derived(
		/^\/writings\/(?:poems|stories|blogs)\/[^/]+\/?$/.test(page.url.pathname)
	);

	beforeNavigate(() => {
		isNavigating = true;
	});

	afterNavigate(() => {
		isNavigating = false;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} sizes="any" />
	<link rel="icon" href="/soferbox-mark.svg" type="image/svg+xml" />
	<meta name="theme-color" content="#f2eedf" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="canonical" href={canonicalUrl} />
	<link rel="alternate" type="application/rss+xml" title="SoferBox writings" href={publicUrl('/rss.xml')} />
	{#if page.url.origin !== SITE_ORIGIN}<meta name="robots" content="noindex, nofollow" />{/if}
	<meta property="og:site_name" content="SoferBox" />
	{#if !hasArticleShareImage}
		<meta property="og:type" content="website" />
		<meta property="og:url" content={canonicalUrl} />
		<meta property="og:title" content="SoferBox — a home for words worth keeping" />
		<meta property="og:description" content="Poems, short stories and reflections, gathered in one little corner of the internet." />
		<meta name="twitter:title" content="SoferBox — a home for words worth keeping" />
		<meta name="twitter:description" content="Poems, short stories and reflections, gathered in one little corner of the internet." />
	{/if}
</svelte:head>
{#if !hasArticleShareImage}<SocialImage image={defaultShareImage} />{/if}

{#if isNavigating}
	<div class="navigation-loading" role="status" aria-live="polite">
		<span class="navigation-loading-label">Opening page…</span>
	</div>
{/if}
<a class="skip-link" href="#main-content">Skip to content</a>
<RetroHeader />
<div id="main-content" tabindex="-1">
	{@render children()}
</div>
<Footer />
