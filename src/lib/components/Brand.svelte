<script lang="ts">
	let { large = false }: { large?: boolean } = $props();
</script>
<a href="/" class="brand-lockup" class:large aria-label="SoferBox home">
	<img src="/brand/logo-dark.png" width="604" height="164" alt="SoferBox" />
</a>
<style>
	.brand-lockup { display:inline-flex; align-items:center; flex-shrink:0; max-width:100%; text-decoration:none; }
	.brand-lockup img { width:clamp(152px, 20vw, 230px); height:auto; max-width:100%; display:block; }
	.brand-lockup.large img { width:clamp(210px, 36vw, 410px); }
</style>
