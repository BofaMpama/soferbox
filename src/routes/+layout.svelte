<script lang="ts">
	import '../app.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import favicon from '$lib/assets/SB-FAVICON.png';
	import RetroHeader from './RetroHeader.svelte';
	import Footer from './Footer.svelte';
	import { dev } from '$app/environment';
	import { publicUrl, SITE_ORIGIN } from '$lib/site';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	injectAnalytics({ mode: dev ? 'development' : 'production' });

	let { children } = $props();
	let isNavigating = $state(false);
	let shareImageUrl = $derived(publicUrl('/SoferBox-OG.jpg'));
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
	<link rel="icon" href="/soferbox-favicon.svg" type="image/svg+xml" />
	<meta name="theme-color" content="#f2eedf" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="canonical" href={canonicalUrl} />
	<link rel="alternate" type="application/rss+xml" title="SoferBox writings" href={publicUrl('/rss.xml')} />
	{#if page.url.origin !== SITE_ORIGIN}<meta name="robots" content="noindex, nofollow" />{/if}
	<meta property="og:site_name" content="SoferBox" />
	{#if !hasArticleShareImage}
		<meta property="og:image" content={shareImageUrl} />
		<meta property="og:image:secure_url" content={shareImageUrl} />
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content="1734" />
		<meta property="og:image:height" content="907" />
		<meta property="og:image:alt" content="SoferBox" />
		<meta name="twitter:image" content={shareImageUrl} />
		<meta name="twitter:image:alt" content="SoferBox" />
	{/if}
</svelte:head>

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
