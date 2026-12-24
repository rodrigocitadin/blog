<script lang="ts">
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div id="top">
	{@render children()}
</div>

<style>
	div {
		overflow-x: clip;
	}
</style>
