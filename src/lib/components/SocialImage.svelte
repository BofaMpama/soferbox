<script lang="ts">
	let { image }: { image: { url: string; type: string; width: number; height: number; alt: string } } = $props();
</script>
<svelte:head>
	<meta property="og:image" content={image.url} />
	<meta property="og:image:secure_url" content={image.url} />
	<meta property="og:image:type" content={image.type} />
	<meta property="og:image:width" content={String(image.width)} />
	<meta property="og:image:height" content={String(image.height)} />
	<meta property="og:image:alt" content={image.alt} />
	<meta name="twitter:image" content={image.url} />
	<meta name="twitter:image:alt" content={image.alt} />
</svelte:head>
