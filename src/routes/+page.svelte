<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Deck from '#lib/components/Deck.svelte';
	import Edge from '#lib/components/Edge.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Head from '#lib/components/Head.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Projects from '#lib/components/Projects.svelte';
	import Quote from '#lib/components/Quote.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import { computer } from '#lib/engine/computer.ts';
	import { scatter } from '#lib/engine/letters.ts';
	import { knot, torus } from '#lib/engine/shapes.ts';
	import { solid } from '#lib/engine/solid.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let covered = $state(false);

	/**
	 * Sits at the top of the white sheet and tells when it has passed the top of the screen. The margin
	 * turns everything above the screen into the observed area, so jumps between sections count too.
	 */
	const watch: Attachment = (el) => {
		const seen = new IntersectionObserver(([e]) => (covered = e.isIntersecting), {
			root: document,
			rootMargin: '1000000px 0px -100% 0px'
		});
		seen.observe(el);
		return () => seen.disconnect();
	};
</script>

<Head />

<Hero {covered} />

<div class="sheet">
	<div class="mark" {@attach watch}></div>
	<Edge />
	<main>
		<section id="about" class="wrap">
			<div class="pair">
				<div class="computer">
					<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
					<canvas
						{@attach computer}
						role="img"
						aria-label="An old beige computer with its keyboard and mouse, drawn with mathematical symbols. The screen says: fiat lux"
					></canvas>
				</div>
				<div class="bio">
					<p class="lead" {...scatter}>
						I'm Rodrigo. I write backend software, mostly the kind where several computers have to
						agree on something.
					</p>
					<p {...scatter}>
						I learn by rebuilding. A paper or a protocol doesn't click for me until I've written a
						small version of it. The projects here are those small versions, and the posts are what
						I learned along the way.
					</p>
					<p {...scatter}>
						Why saints, mathematics and computers? I could just say that I like them. But
						mathematics is closer to the divine than we tend to think. A proof holds only because
						something holds it up, and beneath all of them is the one being that could not have
						failed to exist. We call Him God.
					</p>
				</div>
			</div>
		</section>

		<section class="wrap" aria-label="The trefoil knot">
			<div class="pair">
				<div class="words">
					<Quote
						latin="Omnia in mensura et numero et pondere disposuisti"
						english="You have ordered all things by measure and number and weight."
						source="Wisdom 11:20"
					/>
					<p {...scatter}>
						This is the trefoil, the simplest knot that can't be undone. Press it flat and you get
						the triquetra, an old sign for the Trinity: three arcs, one line.
					</p>
					<pre class="mono" {...scatter}>x = (2 + cos 3t) cos 2t
y = (2 + cos 3t) sin 2t
z = sin 3t</pre>
				</div>
				<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
				<canvas
					{@attach solid(knot)}
					role="img"
					aria-label="A trefoil knot turning slowly, drawn with mathematical symbols"
				></canvas>
			</div>
		</section>

		<section id="posts" class="wrap">
			<SectionTitle text="Posts">
				<Quote
					small
					latin="Fides quaerens intellectum"
					english="Faith seeking understanding."
					source="Anselm of Canterbury"
				/>
			</SectionTitle>
			<Deck posts={data.posts} />
		</section>

		<section id="projects" class="wrap">
			<SectionTitle text="Projects" />
			<Projects>
				<Quote small latin="Ora et labora" english="Pray and work." source="Benedictine motto" />
			</Projects>
		</section>

		<section class="wrap last" aria-label="The torus">
			<div class="pair">
				<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
				<canvas
					{@attach solid(torus)}
					role="img"
					aria-label="A torus turning slowly, drawn with mathematical symbols, with one blue circle around it and one through it"
				></canvas>
				<div class="words">
					<Quote
						latin="Sicut erat in principio, et nunc, et semper, et in saecula saeculorum"
						english="As it was in the beginning, is now, and ever shall be, world without end."
						source="Gloria Patri"
					/>
					<p {...scatter}>
						A torus is one circle carried around another, S¹&nbsp;×&nbsp;S¹: two halos, multiplied.
						Follow either one and it brings you back to where you began.
					</p>
					<pre class="mono" {...scatter}>x = (2 + 0.8 cos v) cos u
y = (2 + 0.8 cos v) sin u
z = 0.8 sin v</pre>
				</div>
			</div>
		</section>
	</main>
	<Footer />
</div>

<style>
	.sheet {
		position: relative;
		z-index: 1;
		background: var(--paper);
	}
	.mark {
		position: absolute;
		top: 0;
		left: 0;
		width: 1px;
		height: 1px;
	}
	#about {
		padding-top: 130px;
	}
	.last {
		padding-bottom: 190px;
	}

	.bio {
		flex: 1 1 420px;
	}
	.bio p {
		max-width: 27em;
		margin: 20px 0 0;
		text-wrap: pretty;
	}
	.bio .lead {
		max-width: none;
		margin: 0 0 30px;
		font-size: clamp(28px, 2.9vw, 38px);
		line-height: 1.16;
		letter-spacing: -0.01em;
	}
	.bio .lead + p {
		margin-top: 0;
	}

	.words {
		flex: 1 1 500px;
	}
	.words > p {
		max-width: 23em;
		margin: 48px 0 0;
		text-wrap: pretty;
	}
	.words > pre {
		margin: 24px 0 0;
	}
	canvas {
		display: block;
		flex: 0 1 560px;
		width: 560px;
		min-width: 0;
		aspect-ratio: 1;
		touch-action: pan-y;
	}
	/* The canvas is larger than its place, so that nothing is cut off while the computer turns. */
	.computer {
		position: relative;
		flex: 0 1 560px;
		aspect-ratio: 1.08;
	}
	.computer canvas {
		position: absolute;
		inset: -20%;
		width: 140%;
		height: 140%;
		aspect-ratio: auto;
	}

	@media (max-width: 800px) {
		#about {
			padding-top: 104px;
		}
		canvas {
			align-self: center;
			width: 100%;
		}
	}
</style>
