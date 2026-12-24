<script lang="ts">
	import { faulty } from '#lib/engine/faults.ts';
	import { figures, type FigureName } from '#lib/figures.ts';

	/** A square as large as the parent's --height. */
	let { name }: { name: FigureName } = $props();
	const figure = $derived(figures[name]);
</script>

<img
	{@attach faulty}
	src={figure.src}
	alt={figure.alt}
	width="800"
	height="800"
	draggable="false"
/>

<style>
	img {
		display: block;
		width: min(100%, var(--height));
		height: auto;
	}
</style>
