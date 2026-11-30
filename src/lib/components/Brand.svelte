<script lang="ts">
	let { large = false }: { large?: boolean } = $props();
</script>
<a href="/" class="brand-lockup" class:large aria-label="SoferBox home">
	<svg viewBox="0 0 36 34" aria-hidden="true"><path d="M6 10h17v19H6zM10 6h17v19M14 2h17v19M10 15h9M10 19h9M10 23h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 25h5v4h-5z" fill="#d65b4b"/></svg>
	<span>Sofer<span class="accent">Box.</span></span>
</a>
<style>
	.brand-lockup { display:inline-flex; flex-shrink:0; align-items:center; gap:.55em; min-width:0; font:500 clamp(1.45rem, 4vw, 2.5rem)/1.1 var(--font-editorial); letter-spacing:-.065em; text-decoration:none; color:var(--paper); }
	.brand-lockup svg { width:1.05em; height:1.05em; color:var(--yellow); flex-shrink:0; }
	.brand-lockup.large { font-size:clamp(2.1rem, 6vw, 4rem); }
	.accent { color:var(--yellow); }
</style>
