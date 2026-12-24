// One clock for every drawing on the page. At most one of them is redrawn per screen frame, and only
// while it is visible. With reduced motion each drawing is painted once and stays still.

export interface Act {
	/** Paints one frame. `STILL` asks for a frame that says everything on its own. */
	draw(t: number): void;
	/** How long to wait before the next frame, in milliseconds. */
	gap(t: number): number;
	/** The canvas changed size: allocate again and forget the last frame. */
	resize(): void;
	/** False while something is still loading. */
	ready: boolean;
	/** The drawing is on screen as far as the browser knows, but something covers it. */
	covered?(): boolean;
}

export const STILL = 1e9;

export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Entry {
	act: Act;
	near: boolean;
	next: number;
}

const entries: Entry[] = [];
let frame = 0;
let turn = 0;

function loop(t: number) {
	frame = 0;
	if (isCalm()) return;
	wake();
	for (let k = 0; k < entries.length; k++) {
		const entry = entries[(turn + k) % entries.length];
		if (!entry.near || !entry.act.ready || t < entry.next || entry.act.covered?.()) continue;
		entry.next = t + entry.act.gap(t);
		entry.act.draw(t);
		turn += k + 1;
		return;
	}
}

function wake() {
	if (!frame && entries.some((entry) => entry.near)) frame = requestAnimationFrame(loop);
}

/** Puts a drawing on the stage. Returns `refresh`, for when its data arrives, and `leave`. */
export function perform(canvas: HTMLCanvasElement, act: Act) {
	const entry: Entry = { act, near: false, next: 0 };
	entries.push(entry);

	const refresh = () => {
		act.resize();
		if (act.ready && isCalm()) act.draw(STILL);
	};
	let width = 0;
	const resized = new ResizeObserver(() => {
		if (canvas.clientWidth === width) return;
		width = canvas.clientWidth;
		refresh();
	});
	const seen = new IntersectionObserver(([e]) => {
		entry.near = e.isIntersecting;
		wake();
	});
	const preference = matchMedia('(prefers-reduced-motion: reduce)');
	const changed = () => {
		refresh();
		wake();
	};
	resized.observe(canvas);
	seen.observe(canvas);
	preference.addEventListener('change', changed);

	// The symbols are drawn with the site's pixel font, so they wait for it.
	let gone = false;
	document.fonts.load("9px 'Departure Mono'", 'θπ∂').then(() => gone || refresh());

	return {
		refresh,
		leave() {
			gone = true;
			entries.splice(entries.indexOf(entry), 1);
			resized.disconnect();
			seen.disconnect();
			preference.removeEventListener('change', changed);
		}
	};
}
