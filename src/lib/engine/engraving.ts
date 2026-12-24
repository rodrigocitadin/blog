import type { Attachment } from 'svelte/attachments';
import { perform, STILL, type Act } from './stage';

const COL = 4;
const ROW = 6;
const RAMP = '8%θ∂π√≠×÷=+:·';
const WHITE = 0xffffffff;
const AWAY = -1e4;
/** How far he leans, as a part of his width. */
const LEAN_X = 0.05;
const LEAN_Y = 0.034;
/** How long he takes to follow the pointer, in milliseconds. */
const LAG = 220;

/** What each cell of 4 × 6 dots shows. */
const DOTS = 0;
const SYMBOL = 1;
const NOTHING = 2;

const clamp = (x: number, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, x));
const smooth = (from: number, to: number, x: number) => {
	const t = clamp((x - from) / (to - from), 0, 1);
	return t * t * (3 - 2 * t);
};

/**
 * Engraves a picture in white dots, again for every frame that needs it. The picture is a map: red is
 * the light, green the depth and blue the outline. The depth lets it lean a little towards the pointer.
 */
export function engraving(url: string, covered: () => boolean): Attachment<HTMLCanvasElement> {
	return (canvas) => {
		const g = canvas.getContext('2d')!;
		const art = document.createElement('canvas');
		const a = art.getContext('2d')!;
		const symbols = document.createElement('canvas');
		const noise = Float32Array.from({ length: 4096 }, Math.random);
		const random = (i: number) => noise[i & 4095];

		let map: ImageBitmap | null = null;
		let k = 2; // canvas pixels per dot
		let phone = false;
		let w = 0;
		let h = 0;
		let cols = 0;
		let rows = 0;
		/** The width of his head and chest in dots, without the arms. Movement is measured by it. */
		let span = 0;
		// per dot
		let light = new Float32Array(0);
		let depth = new Float32Array(0);
		let inside = new Uint8Array(0);
		let slopeX = new Float32Array(0);
		let slopeY = new Float32Array(0);
		let bits = new Uint8Array(0);
		// per row: where he can be, however far he leans. Nothing outside of it is ever computed.
		let from = new Int32Array(0);
		let to = new Int32Array(0);
		/** What three rows of dots still owe to each other. */
		let error = new Float32Array(0);
		let image = new ImageData(1, 1);
		let dots = new Uint32Array(image.data.buffer);
		// per cell
		let state = new Uint8Array(0);
		let tones = new Float32Array(0);
		let count = new Uint8Array(0);
		let worn = new Uint8Array(0);
		let near = new Uint8Array(0);

		let [mx, my, tx, ty] = [0, 0, 0, 0];
		let [px, py] = [AWAY, AWAY];
		let touched = -1e9;
		let born = 0;
		let before = 0;
		/** What a frame costs on this computer, in milliseconds. */
		let cost = 0;
		let slip: { row: number; rows: number; by: number; until: number } | null = null;
		let nextSlip = 5000;
		let pose = '';
		let last = '';

		function readMap() {
			if (!map || !w) return;
			const c = document.createElement('canvas');
			c.width = w;
			c.height = h;
			const q = c.getContext('2d', { willReadFrequently: true })!;
			q.imageSmoothingQuality = 'high';
			q.drawImage(map, 0, 0, w, h);
			const data = q.getImageData(0, 0, w, h).data;
			const n = w * h;
			light = new Float32Array(n);
			depth = new Float32Array(n);
			inside = new Uint8Array(n);
			slopeX = new Float32Array(n);
			slopeY = new Float32Array(n);
			bits = new Uint8Array(n);
			image = a.createImageData(w, h);
			dots = new Uint32Array(image.data.buffer);
			for (let i = 0; i < n; i++) {
				light[i] = data[i * 4] / 255;
				depth[i] = data[i * 4 + 1] / 255;
				inside[i] = data[i * 4 + 2] > 64 ? 1 : 0;
			}
			for (let y = 3; y < h - 3; y++)
				for (let x = 3; x < w - 3; x++) {
					const i = y * w + x;
					slopeX[i] = ((depth[i + 3] - depth[i - 3]) * span) / 24;
					slopeY[i] = ((depth[i + 3 * w] - depth[i - 3 * w]) * span) / 24;
				}

			const [leanX, leanY] = [
				Math.ceil(span * LEAN_X * 0.7) + 1,
				Math.ceil(span * LEAN_Y * 0.7) + 1
			];
			from = new Int32Array(h).fill(w);
			to = new Int32Array(h);
			for (let y = 0; y < h; y++) {
				const row = inside.subarray(y * w, (y + 1) * w);
				const first = row.indexOf(1);
				if (first < 0) continue;
				const [left, right] = [
					Math.max(0, first - leanX),
					Math.min(w, row.lastIndexOf(1) + leanX + 1)
				];
				for (let v = Math.max(0, y - leanY); v <= Math.min(h - 1, y + leanY); v++) {
					from[v] = Math.min(from[v], left);
					to[v] = Math.max(to[v], right);
				}
			}
			error = new Float32Array((w + 4) * 3);

			cols = Math.ceil(w / COL);
			rows = Math.ceil(h / ROW);
			state = new Uint8Array(cols * rows);
			tones = new Float32Array(cols * rows);
			count = new Uint8Array(cols * rows);
			worn = new Uint8Array(cols * rows);
			near = new Uint8Array(cols * rows);
			// he comes apart at the foot
			for (let row = 0; row < rows; row++)
				for (let col = 0; col < cols; col++) {
					const y = (row + 0.5) / rows;
					const chance =
						0.6 * random((row >> 1) * 61 + Math.floor(col / 5)) + 0.4 * random(row * 97 + col);
					worn[row * cols + col] =
						chance < smooth(0.9, 1.03, y)
							? NOTHING
							: chance < smooth(0.76, 1.02, y)
								? SYMBOL
								: DOTS;
				}
			pose = last = '';
		}

		/**
		 * Lean by the depth, light from the pointer's side, then reduce to dots (Atkinson, 1984). It runs
		 * for some hundred thousand dots per frame, so there is nothing in the loop but arithmetic.
		 */
		function engrave(X: number, Y: number) {
			// Local names, which the browser reads much faster than those outside of the function.
			const [W, H, C] = [w, h, cols];
			const [L, D, I, SX, SY, B] = [light, depth, inside, slopeX, slopeY, bits];
			const [E, T, N] = [error, tones, count];
			const sx = X * span * LEAN_X;
			const sy = Y * span * LEAN_Y;
			const [right, foot] = [W - 1, H - 1];
			const stride = W + 4;
			let [now, next, after] = [0, stride, 2 * stride];
			E.fill(0);
			T.fill(0);
			N.fill(0);
			for (let y = 0; y < H; y++) {
				const cells = Math.floor(y / ROW) * C;
				const end = to[y];
				for (let x = from[y], at = y * W + x; x < end; x++, at++) {
					let z = 0.35;
					let i = 0;
					for (let n = 0; n < 3; n++) {
						let u = (x - (z - 0.3) * sx + 0.5) | 0;
						let v = (y - (z - 0.3) * sy + 0.5) | 0;
						if (u < 0) u = 0;
						else if (u > right) u = right;
						if (v < 0) v = 0;
						else if (v > foot) v = foot;
						i = v * W + u;
						z = (z + D[i]) / 2;
					}
					if (I[i] === 0) {
						B[at] = 0;
						continue;
					}
					let turned = -SX[i] * X - SY[i] * Y;
					if (turned > 1) turned = 1;
					else if (turned < -1) turned = -1;
					const tone = L[i] * (1 + 0.6 * turned);
					const wanted = tone + E[now + x + 1];
					const bit = wanted > 0.5 ? 1 : 0;
					B[at] = bit;
					const rest = (wanted - bit) / 8;
					E[now + x + 2] += rest;
					E[now + x + 3] += rest;
					E[next + x] += rest;
					E[next + x + 1] += rest;
					E[next + x + 2] += rest;
					E[after + x + 1] += rest;
					const cell = cells + (x >> 2);
					T[cell] += tone;
					N[cell]++;
				}
				E.fill(0, now, now + stride);
				[now, next, after] = [next, after, now];
			}
			for (let q = 0; q < T.length; q++) T[q] = N[q] > 8 ? T[q] / N[q] : -1;
		}

		/** Leaves out the dots of the cells that show something else. */
		function compose() {
			const [W, C, B, S, O] = [w, cols, bits, state, dots];
			for (let y = 0; y < h; y++) {
				const cells = Math.floor(y / ROW) * C;
				const end = y * W + to[y];
				for (let x = from[y], i = y * W + x; i < end; x++, i++)
					O[i] = B[i] === 1 && S[cells + (x >> 2)] === DOTS ? WHITE : 0;
			}
		}

		const act: Act = {
			ready: false,
			covered,
			// Every frame while someone is there, or every other one on phones and slow computers. Slow when nobody
			// is looking closely.
			gap: (t) =>
				t - touched < 1500 || t - born < 2200 || slip ? (phone || cost > 11 ? 25 : 0) : 160,
			resize() {
				const dpr = Math.min(3, window.devicePixelRatio || 1);
				const width = canvas.clientWidth;
				if (!width) return;
				phone = innerWidth < 800;
				k = Math.max(1, Math.round((width < 560 ? 1.5 : 2) * dpr));
				w = Math.floor((width * dpr) / k);
				h = Math.floor((canvas.clientHeight * dpr) / k);
				span = (h * 2) / 3;
				canvas.width = w * k;
				canvas.height = h * k;
				art.width = w;
				art.height = h;
				symbols.width = RAMP.length * COL * k;
				symbols.height = ROW * k;
				const f = symbols.getContext('2d')!;
				f.font = `${COL * k * 1.375}px 'Departure Mono', monospace`;
				f.fillStyle = '#ffffff';
				[...RAMP].forEach((s, i) => f.fillText(s, i * COL * k, ROW * k * 0.8));
				readMap();
			},
			draw(t) {
				if (!cols) return;
				const still = t >= STILL;
				if (still) {
					mx = my = 0;
					px = py = AWAY;
					slip = null;
				} else {
					born ||= t;
					if (t - touched > 3000) {
						tx = Math.sin(t / 5200) * 0.45;
						ty = Math.sin(t / 7900) * 0.25;
						px = py = AWAY;
					}
					// by the clock, so that he moves alike on every computer
					const step = 1 - Math.exp(-Math.min(250, t - before) / LAG);
					before = t;
					mx += (tx - mx) * step;
					my += (ty - my) * step;
					if (t > nextSlip) {
						slip = {
							row: Math.floor(Math.random() * rows * 0.8),
							rows: 1 + Math.floor(Math.random() * 3),
							by: Math.random() < 0.5 ? -9 : 11,
							until: t + 240
						};
						nextSlip = t + 3000 + Math.random() * 4500;
					}
					if (slip && t > slip.until) slip = null;
				}

				// Nothing to do unless something people can see has changed.
				const X = Math.round(mx * 22) / 22;
				const Y = Math.round(my * 16) / 16;
				const now = `${X},${Y}`;
				const age = still ? STILL : t - born;
				const pointed = px > AWAY;
				const beat = pointed ? Math.floor(t / 110) : 0;
				const key = [
					now,
					slip ? `${slip.row}/${slip.by}` : '',
					age < 2200 ? t : '',
					Math.floor(px),
					Math.floor(py),
					beat
				].join();
				if (key === last) return;
				last = key;
				const started = performance.now();
				if (now !== pose) {
					engrave(X, Y);
					pose = now;
				}

				// Around the pointer the dots turn into symbols. `near` marks the cells within reach of it.
				const reach = span * 0.13;
				const arriving = age < 2200;
				for (let row = 0, q = 0; row < rows; row++) {
					const down = (row + 0.5) * ROW - py;
					const level = pointed && Math.abs(down) < reach;
					for (let col = 0; col < cols; col++, q++) {
						let s = worn[q];
						near[q] = 0;
						if (level) {
							const across = (col + 0.5) * COL - px;
							const d = Math.sqrt(across * across + down * down);
							if (d < reach) {
								near[q] = 1;
								if (s === DOTS && random(row * 131 + col) > d / reach - 0.25) s = SYMBOL;
							}
						}
						if (arriving) {
							// he arrives cell by cell: nothing, then symbols, then dots
							const n = random(row * 131 + col) * 1500;
							if (n > age) s = NOTHING;
							else if (n > age - 500 && s === DOTS) s = SYMBOL;
						}
						state[q] = s;
					}
				}

				compose();
				a.putImageData(image, 0, 0);
				g.clearRect(0, 0, canvas.width, canvas.height);
				g.imageSmoothingEnabled = false;
				const blit = (y: number, n: number, by: number) => {
					if (n > 0) g.drawImage(art, 0, y, w, n, by * k, y * k, w * k, n * k);
				};
				if (slip) {
					const y = slip.row * ROW;
					const n = slip.rows * ROW;
					blit(0, y, 0);
					blit(y, n, slip.by);
					blit(y + n, h - y - n, 0);
				} else blit(0, h, 0);

				const [cw, ch] = [COL * k, ROW * k];
				for (let row = 0, q = 0; row < rows; row++) {
					const by = slip && row >= slip.row && row < slip.row + slip.rows ? slip.by * k : 0;
					for (let col = 0; col < cols; col++, q++) {
						if (state[q] !== SYMBOL || tones[q] < 0) continue;
						const jump = near[q] ? Math.floor(random(q * 7 + beat * 13) * 4) - 1 : 0;
						const dark = 1 - clamp(tones[q], 0, 1);
						const s = clamp(Math.floor(dark * RAMP.length * 0.92) - jump, 0, RAMP.length - 1);
						g.drawImage(symbols, s * cw, 0, cw, ch, col * cw + by, row * ch, cw, ch);
					}
				}
				if (!still) cost += (performance.now() - started - cost) * 0.1;
			}
		};

		const move = (e: PointerEvent) => {
			if (covered()) return;
			const box = canvas.getBoundingClientRect();
			const scale = w / box.width;
			touched = performance.now();
			tx = clamp((e.clientX - box.left - box.width / 2) / (box.height * 0.6));
			ty = clamp((e.clientY - box.top - box.height * 0.35) / (box.height * 0.7));
			px = (e.clientX - box.left) * scale;
			py = (e.clientY - box.top) * scale;
		};
		addEventListener('pointermove', move, { passive: true });
		addEventListener('pointerdown', move, { passive: true });
		const { refresh, leave } = perform(canvas, act);

		let gone = false;
		fetch(url)
			.then((response) => response.blob())
			.then(createImageBitmap)
			.then((bitmap) => {
				if (gone) return;
				map = bitmap;
				act.ready = true;
				refresh();
			})
			.catch((reason) => console.error('The engraving could not be loaded', reason));

		return () => {
			gone = true;
			leave();
			removeEventListener('pointermove', move);
			removeEventListener('pointerdown', move);
		};
	};
}
