<script lang="ts">
	/** Outside the first page the links lead back to it. */
	let { away = false }: { away?: boolean } = $props();
	const home = $derived(away ? '/' : '');
</script>

<nav class="mono" aria-label="Main">
	<a class="light" href="{home}#about">about</a>
	<a class="light" href={away ? '/posts/' : '#posts'}>posts</a>
	<a class="light" href="{home}#projects">projects</a>
	<a class="light" href="#contact">contact</a>
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px clamp(16px, 2.6vw, 28px);
	}
</style>
