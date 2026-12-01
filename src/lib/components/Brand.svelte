<script lang="ts">
	let { large = false }: { large?: boolean } = $props();
</script>
<a href="/" class="brand-lockup" class:large aria-label="SoferBox home">
	<img src="/soferbox-mark.svg" width="50" height="50" alt="" />
	<span>Sofer<span class="accent">Box</span></span>
</a>
<style>
	.brand-lockup { display:inline-flex; flex-shrink:0; align-items:center; gap:.35em; min-width:0; font:500 clamp(1.5rem, 3.2vw, 2.4rem)/1.1 var(--font-editorial); letter-spacing:-.055em; text-decoration:none; color:var(--paper); }
	.brand-lockup img { width:1.32em; height:1.32em; object-fit:contain; flex-shrink:0; }
	.brand-lockup.large { font-size:clamp(2rem, 5vw, 3.7rem); }
	.accent { color:var(--yellow); }
</style>
