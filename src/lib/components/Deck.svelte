<script lang="ts">
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { glitch } from '#lib/engine/faults.ts';
	import { scatter } from '#lib/engine/letters.ts';
	import { isCalm } from '#lib/engine/stage.ts';
	import type { PostSummary } from '#lib/server/posts.ts';
	import { longDate } from '#lib/site.ts';
	import Plate from './Plate.svelte';

	let { posts }: { posts: PostSummary[] } = $props();

	const small = new MediaQuery('max-width: 800px', false);
	const per = $derived(small.current ? 1 : 2);
	let first = $state(0);
	let live = $state(false);
	const at = $derived(first - (first % per));
	const last = $derived(Math.min(at + per, posts.length));

	let list: HTMLUListElement;
	let noise: HTMLCanvasElement;
	let timer: ReturnType<typeof setInterval> | undefined;
	let grabbed = [0, 0];

	onMount(() => {
		live = true;
		return () => {
			clearInterval(timer);
			glitch.busy = false;
		};
	});

	/**
	 * The pictures fail to render, and what comes back is the next ones. The texts take no part in it: they
	 * change once, whole, so that two of them are never on top of each other.
	 */
	function swap(direction: 1 | -1) {
		if (glitch.busy) return;
		const pages = Math.ceil(posts.length / per);
		const to = ((at / per + direction + pages) % pages) * per;
		if (isCalm()) {
			first = to;
			return;
		}
		glitch.busy = true;
		const cards = [...list.children] as HTMLElement[];
		const part = (from: number, name: string) =>
			cards.slice(from, from + per).map((card) => card.querySelector<HTMLElement>(name)!);
		const [out, into] = [part(at, '.picture'), part(to, '.picture')];
		const [outText, intoText] = [part(at, '.text'), part(to, '.text')];
		const width = (noise.width = list.offsetWidth);
		const height = (noise.height = out[0].offsetHeight);
		const g = noise.getContext('2d')!;
		const R = Math.random;

		// Horizontal bands, each going over to the new picture at its own moment.
		const bands: { top: number; bottom: number; at: number }[] = [];
		for (let y = 0; y < height;) {
			const h = 12 * (1 + Math.floor(R() * R() * 9));
			bands.push({ top: y, bottom: Math.min(height, y + h), at: R() * 0.8 + 0.1 });
			y += h;
		}
		const cut = (which: typeof bands) => {
			const boxes = which.map(
				({ top, bottom }) => `-40px ${top}px, 120% ${top}px, 120% ${bottom}px, -40px ${bottom}px`
			);
			return `polygon(${boxes.join(', ') || '0 0, 0 0, 0 0'})`;
		};

		const steps = 10;
		let step = 0;
		const frame = () => {
			const p = step / steps;
			g.clearRect(0, 0, width, height);
			if (step++ >= steps) {
				clearInterval(timer);
				for (const el of [...out, ...into, ...outText, ...intoText])
					el.style.clipPath = el.style.transform = el.style.visibility = '';
				glitch.busy = false;
				first = to;
				return;
			}
			const wild = Math.sin(Math.PI * Math.min(1, p + 0.12));
			const jump = () => `translateX(${Math.round((R() - 0.5) * 60 * wild)}px)`;
			const [before, after] = [
				cut(bands.filter((b) => b.at > p)),
				cut(bands.filter((b) => b.at <= p))
			];
			const [there, here] = [jump(), jump()];
			for (const el of out) Object.assign(el.style, { clipPath: before, transform: there });
			for (const el of into)
				Object.assign(el.style, { visibility: 'visible', clipPath: after, transform: here });
			for (const el of outText) el.style.visibility = p < 0.5 ? 'visible' : 'hidden';
			for (const el of intoText) el.style.visibility = p < 0.5 ? 'hidden' : 'visible';

			g.font = "11px 'Departure Mono', monospace";
			for (let k = Math.round(26 * wild); k > 0; k--) {
				const w = 8 * (2 + Math.floor(R() * R() * 34));
				const h = 12 * (1 + Math.floor(R() * 3));
				const x = 8 * Math.floor((R() * width) / 8);
				const y = 12 * Math.floor((R() * height) / 12);
				const kind = R();
				g.fillStyle = kind < 0.3 ? '#1c35c9' : kind < 0.42 ? '#15161a' : '#ffffff';
				g.fillRect(x, y, w, h);
				if (kind < 0.42) continue;
				g.fillStyle = kind < 0.7 ? '#1c35c9' : '#15161a';
				for (let row = 0; row < h; row += 12) {
					let text = '';
					for (let col = 0; col < w; col += 8) text += '8θπ∂≠√+=÷:·'[Math.floor(R() * 11)];
					g.fillText(text, x, y + row + 10);
				}
			}
		};
		timer = setInterval(frame, 55);
		frame();
	}

	function grab(e: TouchEvent) {
		grabbed = [e.touches[0].clientX, e.touches[0].clientY];
	}
	function drop(e: TouchEvent) {
		const x = e.changedTouches[0].clientX - grabbed[0];
		const y = e.changedTouches[0].clientY - grabbed[1];
		if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) swap(x < 0 ? 1 : -1);
	}
</script>

<div class="stage" role="presentation" ontouchstart={grab} ontouchend={drop}>
	<ul bind:this={list} class={{ live }} aria-label="Latest posts">
		{#each posts as post, i (post.slug)}
			<li class={{ on: i >= at && i < last }}>
				<div class="picture"><Plate name={post.figure} /></div>
				<div class="text">
					<h3 {...scatter}><a class="quiet" href="/posts/{post.slug}/">{post.title}</a></h3>
					<p {...scatter}>{post.description}</p>
					<time class="mono" datetime={post.date}>{longDate(post.date)}</time>
				</div>
			</li>
		{/each}
	</ul>
	<canvas bind:this={noise} aria-hidden="true"></canvas>
</div>

<div class="controls">
	<div class="steps">
		<button type="button" aria-label="Previous posts" onclick={() => swap(-1)}>←</button>
		<button type="button" aria-label="Next posts" onclick={() => swap(1)}>→</button>
	</div>
	<span class="mono" aria-live="polite">
		{per > 1 && last > at + 1 ? `${at + 1}–${last}` : at + 1} of {posts.length}
	</span>
	<a href="/posts/">All posts</a>
</div>

<style>
	.stage {
		position: relative;
		margin-top: 40px;
	}
	ul {
		--height: 440px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 64px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* With scripts every page of the deck is in the same place, and only one shows. */
	:global(.js) ul {
		row-gap: 0;
	}
	:global(.js) li {
		grid-row: 1;
		grid-column: 1;
		visibility: hidden;
	}
	:global(.js) li:nth-child(even) {
		grid-column: 2;
	}
	:global(.js) li.on {
		visibility: visible;
	}
	.picture {
		display: flex;
		align-items: flex-end;
		height: var(--height);
	}
	/* The painting and its text share both edges. */
	.picture,
	.text {
		max-width: 440px;
	}
	h3 {
		margin: 28px 0 0;
		font-weight: 400;
		font-size: 34px;
		line-height: 1.06;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	p {
		max-width: 20em;
		margin: 16px 0;
		font-size: 20px;
		line-height: 1.4;
		text-wrap: pretty;
	}
	time {
		color: var(--grey);
	}
	canvas {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 16px 28px;
		align-items: center;
		margin-top: 24px;
	}
	.controls a {
		font-size: 26px;
	}
	.steps {
		display: none;
		gap: 10px;
	}
	:global(.js) .steps {
		display: flex;
	}
	button {
		width: 52px;
		height: 52px;
		border: 1px solid var(--ink);
		background: none;
		color: var(--ink);
		font: 22px/1 var(--mono);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--blue);
		background: var(--blue);
		color: var(--paper);
	}
	@media (max-width: 800px) {
		ul {
			--height: min(100vw - 48px, 43vh, 440px);
			grid-template-columns: minmax(0, 1fr);
		}
		:global(.js) li:nth-child(even) {
			grid-column: 1;
		}
		/* before the scripts know the width of the screen */
		:global(.js) ul:not(.live) li:nth-child(n + 2) {
			visibility: hidden;
		}
		h3 {
			margin-top: 20px;
			font-size: 26px;
		}
		p {
			margin: 10px 0;
			font-size: 17px;
		}
	}
</style>
