<script lang="ts">
	let { recording }: { recording: { url: string; type: string; size: number | null } } = $props();
	let activated = $state(false);
	let failed = $state(false);
	let player: HTMLAudioElement;
	async function start() {
		activated = true;
		failed = false;
		await import('svelte').then(({ tick }) => tick());
		try { await player?.play(); } catch { /* Native controls remain available. */ }
	}
</script>

<section class="author-audio" aria-label="Audio recording">
	<div>
		<p class="section-kicker">In the author's voice</p>
		<h2>Listen to this piece.</h2>
		<p>Recorded by the author{recording.size ? ' · ' + (recording.size / 1000000).toFixed(1) + ' MB' : ''}.</p>
	</div>
	{#if activated}
		<audio bind:this={player} controls preload="none" onerror={() => (failed = true)} aria-label="Author's recording" src={recording.url}>
			Your browser does not support audio playback.
		</audio>
		{#if failed}<p role="status">The recording could not load. <a href={recording.url}>Open the audio file</a>.</p>{/if}
	{:else}
		<button type="button" class="reading-tool" onclick={start}>▶ Play recording</button>
	{/if}
	<p class="audio-note">The written piece is available below. Audio loads only when requested.</p>
</section>
