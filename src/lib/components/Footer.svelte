<script lang="ts">
	import angel from '#lib/art/angel.png';
	import { faulty } from '#lib/engine/faults.ts';
	import { scatter } from '#lib/engine/letters.ts';
	import { contacts } from '#lib/site.ts';

	/** On reading pages the letters are simply there. */
	let { quiet = false }: { quiet?: boolean } = $props();
	const text = $derived(quiet ? {} : scatter);
</script>

<footer id="contact" class="ground">
	<div class="layout">
		<img
			{@attach faulty}
			src={angel}
			alt="A praying angel after Fra Angelico"
			width="188"
			height="440"
		/>
		<div class="words">
			<h2>Q.E.D.</h2>
			<figure>
				<blockquote aria-label="Necessarily, there is an x such that x is God" {...text}>
					□ ∃x G(x)
				</blockquote>
				<figcaption {...text}>
					Necessarily, God exists.<br />Kurt Gödel, last line of the ontological proof
				</figcaption>
			</figure>
			<p {...text}>Found a mistake, or just want to talk? Write to me.</p>
		</div>
		<ul>
			{#each contacts as { name, label, href } (name)}
				<li><span>{name}</span><a class="light" {href}>{label}</a></li>
			{/each}
		</ul>
	</div>
</footer>

<style>
	footer {
		padding: 130px 24px 120px;
		background: var(--blue);
		color: var(--paper);
		font-family: var(--mono);
		font-size: clamp(16.5px, 1.53vw, 22px);
		line-height: 1.4;
	}
	.layout {
		display: grid;
		grid-template-columns: 282px minmax(0, 34em);
		gap: 0 clamp(56px, 9vw, 128px);
		justify-content: center;
	}
	img {
		display: block;
		position: relative;
		top: -8px; /* the picture has more air above the angel than below */
		grid-row: 1 / span 2;
		align-self: center;
		width: 100%;
		height: auto;
		image-rendering: pixelated;
	}
	.words {
		align-self: end;
		min-width: 0;
	}
	h2 {
		display: inline-block;
		margin: 0;
		padding: 2px 12px;
		background: var(--paper);
		color: var(--blue);
		font-weight: 400;
		font-size: inherit;
	}
	figure {
		margin: 1.2em 0 0;
	}
	blockquote {
		margin: 0;
		font-family: 'Times New Roman', Times, serif;
		font-size: clamp(40px, 6.2vw, 90px);
		line-height: 1.1;
		white-space: nowrap;
	}
	figcaption {
		margin-top: 14px;
		text-wrap: pretty;
	}
	p {
		margin: 1.6em 0 0;
	}
	ul {
		display: grid;
		gap: 10px;
		align-self: start;
		margin: 1.8em 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.2em;
	}
	li span {
		width: 5em;
	}
	@media (max-width: 800px) {
		.layout {
			grid-template-columns: 92px minmax(0, 1fr);
			gap: 0 22px;
		}
		img {
			top: 0;
			grid-row: 1;
		}
		ul {
			grid-column: 1 / -1;
			font-size: min(15px, 3.7vw);
		}
		li {
			column-gap: 0.8em;
		}
		li span {
			width: 4em;
		}
	}
</style>
