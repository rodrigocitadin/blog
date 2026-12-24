import { createAttachmentKey } from 'svelte/attachments';
import { tear } from './faults';
import { isCalm } from './stage';

// A text arrives letter by letter, in random order, the first time it is seen. After that it stays
// put, and coming back to it only gives the old screen a chance to misbehave. All of this is painted
// over the text with the CSS Highlight API, so the text itself is never touched.

interface Letter {
	range: Range;
	at: number;
	lit?: number;
}

const FLASH = 70;

let veil: Highlight;
let spark: Highlight;
let queue: Letter[] = [];
let timer: ReturnType<typeof setInterval> | undefined;

/** Texts that have already arrived during this visit. */
const known = new Set<string>();

function tick() {
	const t = performance.now();
	queue = queue.filter((letter) => {
		if (letter.lit === undefined && t >= letter.at) {
			veil.delete(letter.range);
			spark.add(letter.range);
			letter.lit = t;
		}
		if (letter.lit === undefined || t < letter.lit + FLASH) return true;
		spark.delete(letter.range);
		return false;
	});
	if (queue.length) return;
	clearInterval(timer);
	timer = undefined;
}

function hide(range: Range, wait: number) {
	veil.add(range);
	queue.push({ range, at: performance.now() + wait });
	timer ??= setInterval(tick, 30);
}

function split(el: Element) {
	const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	const letters: Range[] = [];
	while (walk.nextNode()) {
		const node = walk.currentNode as Text;
		for (let i = 0; i < node.data.length; i++) {
			if (/\s/.test(node.data[i])) continue;
			const range = new Range();
			range.setStart(node, i);
			range.setEnd(node, i + 1);
			letters.push(range);
		}
	}
	return letters;
}

function arrive(el: Element) {
	const letters = split(el);
	const long = Math.min(600, 300 + letters.length * 2);
	for (const range of letters) hide(range, 30 + Math.random() * long);
}

function misbehave(el: Element) {
	const letters = split(el);
	if (!letters.length || isCalm()) return;
	for (let i = Math.max(1, Math.round(letters.length * 0.05)); i > 0; i--)
		hide(letters[Math.floor(Math.random() * letters.length)], 60 + Math.random() * 260);
	tear(el);
}

function attach(el: HTMLElement) {
	document.documentElement.dataset.started = '';
	if (typeof Highlight === 'undefined' || !CSS.highlights || isCalm()) {
		el.dataset.ready = '';
		return;
	}
	if (!veil) {
		CSS.highlights.set('veil', (veil = new Highlight()));
		CSS.highlights.set('spark', (spark = new Highlight()));
	}
	const text = el.textContent ?? '';
	if (known.has(text)) el.dataset.ready = '';

	let inView = false;
	let later: ReturnType<typeof setTimeout> | undefined;
	const seen = new IntersectionObserver(
		(changes) => {
			for (const e of changes) {
				if (!e.isIntersecting) inView = false;
				if (inView || e.intersectionRatio < 0.1) continue;
				inView = true;
				if (el.dataset.ready === undefined) {
					known.add(text);
					arrive(el);
					el.dataset.ready = '';
				} else if (Math.random() < 0.6) {
					later = setTimeout(() => misbehave(el), Math.random() * 500);
				}
			}
		},
		{ threshold: [0, 0.1] }
	);
	seen.observe(el);

	return () => {
		seen.disconnect();
		clearTimeout(later);
		const mine = (letter: Letter) => el.contains(letter.range.startContainer);
		for (const { range } of queue.filter(mine)) {
			veil.delete(range);
			spark.delete(range);
		}
		queue = queue.filter((letter) => !mine(letter));
	};
}

/** Spread on an element to make its text arrive: `<p {...scatter}>`. */
export const scatter = { 'data-scatter': '', [createAttachmentKey()]: attach };
