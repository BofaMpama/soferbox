<script lang="ts">
	let { label, value, options, onchange }: { label: string; value: string; options: {value: string; label: string}[]; onchange: (value: string) => void } = $props();
	let open = $state(false);
	let root: HTMLDetailsElement;
	let trigger: HTMLElement;
	const current = $derived(options.find(option => option.value === value)?.label ?? label);
	function closeOutside(event: MouseEvent) {
		if (event.target instanceof Node && root && !root.contains(event.target)) open = false;
	}
	function escape(event: KeyboardEvent) {
		if (open && event.key === 'Escape') { open = false; trigger?.focus(); }
	}
	function choose(next: string) { onchange(next); open = false; trigger?.focus(); }
</script>
<svelte:window onclick={closeOutside} onkeydown={escape} />
<details class="archive-picker" bind:this={root} bind:open>
	<summary bind:this={trigger} aria-label={label + ': ' + current}>
		<span>{current}</span>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
	</summary>
	<div class="picker-panel" role="group" aria-label={label}>
		{#each options as option (option.value)}
			<button type="button" class:chosen={option.value === value} aria-pressed={option.value === value} onclick={() => choose(option.value)}>
				<span>{option.label}</span>{#if option.value === value}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>{/if}
			</button>
		{/each}
	</div>
</details>
<style>
	.archive-picker { position:relative; min-width:0; max-width:100%; }
	summary { list-style:none; display:flex; justify-content:space-between; align-items:center; gap:.8rem; min-height:44px; padding:.6rem .8rem; border:1px solid var(--line); border-radius:6px; font:500 .85rem var(--font-interface); cursor:pointer; }
	summary::-webkit-details-marker { display:none; }
	summary span { overflow-wrap:anywhere; }
	summary:hover,details[open] summary { background:#faf8f0; border-color:var(--blue-deep); }
	svg { width:16px; height:16px; flex:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; fill:none; }
	details[open] summary svg { transform:rotate(180deg); }
	.picker-panel { position:absolute; top:calc(100% + 6px); right:0; z-index:20; min-width:max(100%, 11rem); width:max-content; max-width:min(18rem,calc(100vw - 3rem)); background:#faf8f0; padding:.3rem; border:1px solid var(--line); border-radius:7px; box-shadow:0 8px 24px #182b301a; }
	button { display:flex; justify-content:space-between; align-items:center; gap:1rem; width:100%; min-height:44px; text-align:left; padding:.5rem .7rem; border-radius:4px; font:500 .85rem var(--font-interface); color:var(--ink); cursor:pointer; }
	button span { overflow-wrap:anywhere; }
	button:hover { background:#ece9de; }
	button.chosen { background:#e2e8df; color:#205560; }
	summary:focus-visible,button:focus-visible { outline:2px solid var(--blue-deep); outline-offset:2px; box-shadow:none; }
	@media(max-width:480px){.picker-panel { right:auto; left:0; }}
</style>
