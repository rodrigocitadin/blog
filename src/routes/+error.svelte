<script lang="ts">
	import { page } from '$app/state';
	import Banner from '#lib/components/Banner.svelte';
	import Edge from '#lib/components/Edge.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { knot } from '#lib/engine/shapes.ts';
	import { solid } from '#lib/engine/solid.ts';
</script>

<svelte:head>
	<title>{page.status} | Citadin</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Banner />
<div class="sheet">
	<Edge />
	<main class="wrap">
		<div class="pair">
			<div>
				<p class="mono"><span>render error</span> {page.status}</p>
				{#if page.status === 404}
					<h1>¬∃x Page(x)</h1>
					<p>There is no page at this address. It may have moved, or it never was.</p>
				{:else}
					<h1>Something broke</h1>
					<p>This one is on me, not on you. Try again in a moment.</p>
				{/if}
				<p><a href="/">Start again</a> or <a href="/posts/">read the posts</a>.</p>
			</div>
			<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
			<canvas {@attach solid(knot)} role="img" aria-label="A trefoil knot turning slowly"></canvas>
		</div>
	</main>
	<Footer quiet />
</div>

<style>
	.sheet {
		position: relative;
		background: var(--paper);
	}
	main {
		padding-top: 48px;
		padding-bottom: 120px;
	}
	.pair > div {
		flex: 1 1 500px;
	}
	h1 {
		margin: 24px 0 0;
		font-family: 'Times New Roman', Times, serif;
		font-weight: 400;
		font-size: clamp(44px, 6.6vw, 86px);
		line-height: 1.05;
	}
	p {
		max-width: 23em;
		margin: 28px 0 0;
	}
	p.mono {
		margin: 0;
	}
	span {
		padding: 2px 12px;
		background: var(--blue);
		color: var(--paper);
	}
	canvas {
		display: block;
		flex: 0 1 480px;
		width: 480px;
		min-width: 0;
		aspect-ratio: 1;
	}
	@media (max-width: 800px) {
		canvas {
			width: 100%;
		}
	}
</style>
