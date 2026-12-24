<script lang="ts">
	import christ from '#lib/art/christ-map.png';
	import { engraving } from '#lib/engine/engraving.ts';
	import { scatter } from '#lib/engine/letters.ts';
	import { site } from '#lib/site.ts';
	import Broken from './Broken.svelte';
	import Nav from './Nav.svelte';

	/** The sheet has slid all the way over this screen. */
	let { covered }: { covered: boolean } = $props();

	const engraved = engraving(christ, () => covered);
</script>

<svelte:head>
	<link rel="preload" as="fetch" href={christ} crossorigin="anonymous" />
</svelte:head>

<header class="ground" inert={covered}>
	<Nav />
	<h1 {...scatter}><Broken text={site.title} /></h1>
	<p {...scatter}>{site.tagline}</p>
	<div>
		<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
		<canvas
			{@attach engraved}
			role="img"
			aria-label="Christ Pantocrator, after the sixth-century icon at Sinai, engraved in white dots and mathematical symbols: right hand raised in blessing, the Gospels in the left."
		></canvas>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		height: calc(clamp(600px, 100vh, 1080px) + 84px);
		/* He stands low enough for the white edge of the sheet to come apart over him. */
		padding: 22px 24px 28px;
		overflow: hidden;
		background: var(--blue);
		color: var(--paper);
		text-align: center;
	}
	h1 {
		margin: clamp(36px, 7.5vh, 80px) 0 0;
		font-weight: 400;
		font-size: clamp(96px, min(18vw, 19.5vh), 230px);
		line-height: 0.95;
		letter-spacing: -0.03em;
	}
	h1 :global(.broken) {
		color: inherit;
	}
	p {
		margin: 12px 0 0;
		font-size: clamp(21px, 2.1vw, 28px);
		line-height: 1.3;
		text-wrap: balance;
	}
	div {
		container-type: size;
		display: flex;
		flex: 1 1 0;
		align-items: flex-end;
		justify-content: center;
		width: 100%;
		min-height: 0;
		margin-top: 60px;
	}
	canvas {
		display: block;
		flex: none;
		/* His head and chest fit the screen. On a narrow one, the arms go past its edges. */
		width: calc(min(100cqw, 66.5cqh) * 1.4);
		aspect-ratio: 448 / 481;
		touch-action: pan-y;
	}
	@media (max-width: 800px) {
		header {
			max-height: 844px;
		}
	}
</style>
