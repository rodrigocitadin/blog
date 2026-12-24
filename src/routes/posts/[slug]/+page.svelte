<script lang="ts">
	import 'katex/dist/katex.min.css';
	import Banner from '#lib/components/Banner.svelte';
	import Edge from '#lib/components/Edge.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Head from '#lib/components/Head.svelte';
	import Plate from '#lib/components/Plate.svelte';
	import { diagrams } from '#lib/engine/diagrams.ts';
	import { faulty } from '#lib/engine/faults.ts';
	import { longDate } from '#lib/site.ts';
	import type { PageProps } from './$types';
	import './prose.css';

	let { data }: PageProps = $props();
	const { post, html, headings, newer, older } = $derived(data);
</script>

<Head title={post.title} description={post.description} published={post.date} />

<Banner />
<div class="sheet">
	<Edge />
	<main class="wrap">
		<article>
			<header>
				<div>
					<p class="mono">
						<time datetime={post.date}>{longDate(post.date)}</time>
						{#if post.draft}<span class="draft">draft</span>{/if}
					</p>
					<h1 {@attach faulty}>{post.title}</h1>
				</div>
				<div class="picture"><Plate name={post.figure} /></div>
			</header>
			<div class="columns">
				{#if headings.length}
					<nav class="mono" aria-label="In this post">
						<ol>
							{#each headings as { id, text, children } (id)}
								<li>
									<a class="quiet" href="#{id}">{text}</a>
									{#if children.length}
										<ol>
											{#each children as { id, text } (id)}
												<li><a class="quiet" href="#{id}">{text}</a></li>
											{/each}
										</ol>
									{/if}
								</li>
							{/each}
						</ol>
					</nav>
				{/if}
				{#key post.slug}
					<!-- Rendered from content/posts when the site is built. -->
					<div class="prose" {@attach diagrams}>{@html html}</div>
				{/key}
			</div>
		</article>
		{#if newer || older}
			<nav class="more" aria-label="More posts">
				{#each [{ way: '← Older', to: older }, { way: 'Newer →', to: newer }] as { way, to } (way)}
					<div>
						{#if to}
							<span class="mono">{way}</span>
							<a class="quiet" href="/posts/{to.slug}/">{to.title}</a>
						{/if}
					</div>
				{/each}
			</nav>
		{/if}
	</main>
	<Footer quiet />
</div>

<style>
	.sheet {
		position: relative;
		background: var(--paper);
	}
	main {
		padding-top: 64px;
		padding-bottom: 150px;
	}
	/* Painting and contents on the left, title and text on the right. */
	article {
		--side: clamp(200px, 27vw, 300px);
		--gap: clamp(40px, 7vw, 96px);
	}
	header {
		display: grid;
		grid-template-columns: var(--side) minmax(0, 1fr);
		gap: var(--gap);
		/* The last line of the title stands on the lower edge of the painting. */
		align-items: end;
		align-items: last baseline;
	}
	header p {
		margin: 0;
		color: var(--grey);
	}
	.draft {
		margin-left: 1em;
		color: var(--blue);
	}
	h1 {
		margin: 18px 0 0;
		font-weight: 400;
		font-size: clamp(40px, 6vw, 82px);
		line-height: 1;
		letter-spacing: -0.03em;
		text-wrap: balance;
	}
	.picture {
		--height: var(--side);
		order: -1;
	}
	.columns {
		display: grid;
		grid-template-columns: var(--side) minmax(0, 680px);
		gap: 0 var(--gap);
		margin-top: 72px;
	}
	.prose {
		grid-column: 2;
		grid-row: 1;
	}
	.columns nav {
		position: sticky;
		top: 40px;
		grid-column: 1;
		grid-row: 1;
		align-self: start;
		max-height: calc(100vh - 80px);
		overflow-y: auto;
	}
	ol {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	ol ol {
		margin: 10px 0 0 1.2em;
	}
	.columns nav a {
		color: var(--grey);
	}
	.columns nav a:hover {
		color: var(--blue);
	}
	.more {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 40px;
		margin-top: 110px;
		padding-top: 32px;
		border-top: 1px solid var(--ink);
	}
	.more div:last-child {
		text-align: right;
	}
	.more span {
		display: block;
		margin-bottom: 10px;
		color: var(--grey);
	}
	.more a {
		font-size: clamp(22px, 2.4vw, 30px);
		line-height: 1.12;
		text-wrap: balance;
	}
	@media (max-width: 800px) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
		.columns nav {
			position: static;
			grid-column: 1;
			max-height: none;
			margin-bottom: 48px;
			padding-left: 20px;
			border-left: 1px solid var(--blue);
		}
		ol ol {
			display: none;
		}
		.prose {
			grid-column: 1;
			grid-row: 2;
			max-width: 680px;
		}
		main {
			padding-top: 48px;
			padding-bottom: 104px;
		}
		header {
			grid-template-columns: minmax(0, 1fr);
			gap: 36px;
		}
		.picture {
			--height: 260px;
			width: 100%;
		}
		.columns {
			margin-top: 48px;
		}
	}
</style>
