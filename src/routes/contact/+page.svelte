<script lang="ts">
	import '$lib/css/homepage.css';
	let copyStatus = $state('');
	const email = 'contact.soferboxauthor@gmail.com';
	async function copyEmail() {
		try { await navigator.clipboard.writeText(email); copyStatus = 'Email address copied.'; }
		catch { copyStatus = 'Please select and copy the email address above.'; }
	}
</script>

<svelte:head>
	<title>Contact — SoferBox</title>
	<meta name="description" content="Get in touch with Bofa, the writer behind SoferBox." />
</svelte:head>

<main class="contact-page">
	<p class="section-kicker">The line is open</p>
	<h1>Have a thought to share?</h1>
	<p>
		I’d love to hear what resonated with you, or if you have a possible partnership or collaboration, you can send me an email and we'll connect from there.
	</p>
	<a class="contact-email" href={`mailto:${email}`}>
		{email} <span aria-hidden="true">↗</span>
	</a>
	<button class="archive-reset" type="button" onclick={copyEmail}>Copy email address</button>
	{#if copyStatus}<p role="status">{copyStatus}</p>{/if}
</main>
