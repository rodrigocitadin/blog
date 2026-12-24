<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tear } from '#lib/engine/faults.ts';
	import { projects } from '#lib/projects.ts';
	import { site } from '#lib/site.ts';

	/** What comes first in the left half, over the names. */
	let { children }: { children: Snippet } = $props();

	let current = $state(0);
	const drawings: HTMLElement[] = $state([]);

	function pick(i: number) {
		if (i === current) return;
		current = i;
		// Only the drawing breaks: the text has to stay still.
		tear(drawings[i]);
	}
</script>

<div class="index">
	<div class="names">
		{@render children()}
		<ul>
			{#each projects as { name }, i (name)}
				<li>
					<button type="button" aria-pressed={i === current} onclick={() => pick(i)}>{name}</button>
				</li>
			{/each}
		</ul>
	</div>
	<!-- All of them share one place, so its height is that of the tallest and never changes. -->
	<div class="panels" aria-live="polite">
		{#each projects as project, i (project.name)}
			<div class={{ panel: true, on: i === current }}>
				<pre bind:this={drawings[i]} aria-hidden="true">{project.figure.slice(1)}</pre>
				<p>{project.about}</p>
				<div class="mono last">
					<span>{project.lang}</span>
					<a
						href="{site.github}/{project.name}"
						aria-label="{project.name} on GitHub"
						target="_blank"
						rel="noopener"
					>
						View on GitHub →
					</a>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	/* Two halves of the same width that end on the same line. */
	.index {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 64px;
		margin-top: 18px;
	}
	.names {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	ul {
		margin: 41px 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		font-size: clamp(26px, 2.5vw, 34px);
		line-height: 1.2;
		letter-spacing: -0.02em;
	}
	button {
		display: block;
		width: 100%;
		padding: 2px 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		letter-spacing: inherit;
		text-align: left;
		cursor: pointer;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: var(--blue);
	}
	/* Lower than the phrase, and down to the last name. */
	.panels {
		display: grid;
		align-self: end;
	}
	.panel {
		display: flex;
		flex-direction: column;
		grid-area: 1 / 1;
		min-width: 0;
		visibility: hidden;
	}
	.panel.on {
		visibility: visible;
	}
	/* Always ten lines tall, so that the text under it stays in the same place in every project. */
	pre {
		flex: none;
		height: 12em;
		margin: 0 auto;
		font-family: var(--mono);
		font-size: clamp(10.5px, 0.9vw, 13px);
		line-height: 1.2;
	}
	p {
		margin: 20px 0;
		text-wrap: pretty;
	}
	.last {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: auto;
		color: var(--grey);
	}
	a {
		padding: 13px 20px;
		border: 1px solid var(--ink);
		color: var(--ink);
		text-decoration: none;
	}
	a:hover {
		border-color: var(--blue);
		color: var(--paper);
	}
	@media (max-width: 800px) {
		.index {
			grid-template-columns: minmax(0, 1fr);
			gap: 40px;
		}
	}
</style>
