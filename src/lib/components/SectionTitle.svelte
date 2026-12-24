<script lang="ts">
	import type { Snippet } from 'svelte';
	import { scatter } from '#lib/engine/letters.ts';
	import Broken from './Broken.svelte';

	interface Props {
		text: string;
		/** The title of the page itself, not of one of its sections. */
		main?: boolean;
		children?: Snippet;
	}
	let { text, main = false, children }: Props = $props();
</script>

<div>
	<svelte:element this={main ? 'h1' : 'h2'} class="title" {...scatter}>
		<Broken {text} />
	</svelte:element>
	{@render children?.()}
</div>

<style>
	div {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 18px;
	}
	.title {
		margin: 0 0 0 -6px;
		font-weight: 400;
		font-size: clamp(72px, 11vw, 150px);
		line-height: 1;
		letter-spacing: -0.03em;
	}
</style>
