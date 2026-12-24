<script lang="ts">
	import Banner from '#lib/components/Banner.svelte';
	import Edge from '#lib/components/Edge.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Head from '#lib/components/Head.svelte';
	import Plate from '#lib/components/Plate.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import { faulty } from '#lib/engine/faults.ts';
	import { longDate } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Head title="Posts" description="Everything I have written, newest first." />

<Banner />
<div class="sheet">
	<Edge />
	<main class="wrap">
		<SectionTitle main text="Posts" />
		<ul>
			{#each data.posts as post (post.slug)}
				<li>
					<div class="picture"><Plate name={post.figure} /></div>
					<div class="text">
						<time class="mono" datetime={post.date}>{longDate(post.date)}</time>
						{#if post.draft}<span class="mono draft">draft</span>{/if}
						<h2 {@attach faulty}><a class="quiet" href="/posts/{post.slug}/">{post.title}</a></h2>
						<p>{post.description}</p>
					</div>
				</li>
			{/each}
		</ul>
	</main>
	<Footer quiet />
</div>

<style>
	.sheet {
		position: relative;
		background: var(--paper);
	}
	main {
		padding-top: 72px;
		padding-bottom: 150px;
	}
	ul {
		display: grid;
		gap: 88px;
		margin: 72px 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 300px minmax(0, 1fr);
		gap: clamp(32px, 6vw, 80px);
		align-items: center;
	}
	.picture {
		--height: 300px;
	}
	h2 {
		margin: 12px 0 0;
		font-weight: 400;
		font-size: clamp(30px, 3.6vw, 46px);
		line-height: 1.06;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	p {
		max-width: 30em;
		margin: 16px 0 0;
		font-size: 20px;
		line-height: 1.4;
		text-wrap: pretty;
	}
	time {
		color: var(--grey);
	}
	.draft {
		margin-left: 1em;
		color: var(--blue);
	}
	@media (max-width: 800px) {
		main {
			padding-bottom: 104px;
		}
		ul {
			gap: 64px;
			margin-top: 56px;
		}
		li {
			grid-template-columns: 104px minmax(0, 1fr);
			gap: 20px;
		}
		.picture {
			--height: 170px;
		}
		h2 {
			font-size: 26px;
		}
		p {
			font-size: 17px;
		}
	}
</style>
