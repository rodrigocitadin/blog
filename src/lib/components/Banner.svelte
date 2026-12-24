<script lang="ts">
	import { site } from '#lib/site.ts';
	import Broken from './Broken.svelte';
	import Nav from './Nav.svelte';
</script>

<!-- The top of every page but the first. -->
<header class="ground">
	<div>
		<a class="light" href="/"><Broken text={site.title} /></a>
		<Nav away />
	</div>
</header>

<style>
	header {
		background: var(--blue);
		color: var(--paper);
		padding: 40px 24px 184px;
	}
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 40px;
		align-items: center;
		justify-content: space-between;
		max-width: 1112px;
		margin: 0 auto;
	}
	a {
		font-size: 56px;
		line-height: 1;
		letter-spacing: -0.03em;
		text-decoration: none;
	}
	a :global(.broken) {
		color: inherit;
	}
</style>
