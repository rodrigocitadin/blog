<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	interface Props {
		title?: string;
		description?: string;
		/** The day a post came out. */
		published?: string;
	}
	let { title, description = site.description, published }: Props = $props();

	const full = $derived(title ? `${title} | ${site.title}` : `${site.title}: ${site.tagline}`);
	const url = $derived(site.url + page.url.pathname);
</script>

<svelte:head>
	<title>{full}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content={site.title} />
	<meta property="og:title" content={title ?? site.title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:type" content={published ? 'article' : 'website'} />
	{#if published}<meta property="article:published_time" content={published} />{/if}
	<meta name="twitter:card" content="summary" />
</svelte:head>
