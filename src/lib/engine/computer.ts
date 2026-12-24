import type { Attachment } from 'svelte/attachments';
import { Screen } from './screen';
import { perform, STILL, type Act } from './stage';

type Point = [number, number, number];

/** What a point of a face looks like: how light it is, from 0 to 1, or 'glow' for the lit screen. */
type Paint = (u: number, v: number) => number | 'glow' | 'text';

interface Face {
	corners: Point[];
	/** Where each corner falls on the face, in the same units as the model. */
	uv: [number, number][];
	light: number;
	/** Faces of the same round thing share a number, and no line is drawn between them. */
	part: number;
	paint?: Paint;
}

/** Subdivisions of a character, so that thin lines survive. */
const SX = 2;
const SY = 3;
const EYE = 21;

const clamp = (x: number, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, x));

// x to the right, y up, z towards the person sitting in front of it.
function build(paintScreen: Paint): Face[] {
	const faces: Face[] = [];
	const sun = [-0.42, 0.74, 0.53];

	let next = 100;

	function face(corners: Point[], paint?: Paint, part = next++) {
		const [a, b, , d] = corners;
		const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
		const q = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
		const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
		const length = Math.hypot(n[0], n[1], n[2]) || 1;
		const lit = (n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) / length;
		const [w, h] = [Math.hypot(p[0], p[1], p[2]), Math.hypot(q[0], q[1], q[2])];
		faces.push({
			corners,
			part,
			uv: [
				[0, 0],
				[w, 0],
				[w, h],
				[0, h]
			],
			light: 0.5 + 0.44 * clamp(lit),
			paint
		});
	}

	/** A box that may narrow towards the back, with a paint for each side that needs one. */
	function box(
		[x0, x1]: number[],
		[y0, y1]: number[],
		[z0, z1]: number[],
		paint: { front?: Paint; right?: Paint; left?: Paint; top?: Paint } = {},
		back = { x: 0, y0: 0, y1: 0 },
		low = 0
	) {
		const [bx0, bx1, by0, by1] = [x0 + back.x, x1 - back.x, y0 + back.y0, y1 - back.y1];
		const f: Point[] = [
			[x0, y0, z1],
			[x1, y0, z1],
			[x1, y1 - low, z1],
			[x0, y1 - low, z1]
		];
		const b: Point[] = [
			[bx0, by0, z0],
			[bx1, by0, z0],
			[bx1, by1, z0],
			[bx0, by1, z0]
		];
		face([f[0], f[1], f[2], f[3]], paint.front);
		face([f[1], b[1], b[2], f[2]], paint.right);
		face([b[0], f[0], f[3], b[3]], paint.left);
		face([f[3], f[2], b[2], b[3]], paint.top);
		face([b[0], b[1], f[1], f[0]]);
		face([b[1], b[0], b[3], b[2]]);
	}

	const stripes = (from: number, to: number, low: number, high: number, step: number): Paint => {
		return (u, v) =>
			u > from && u < to && v > low && v < high && (v - low) % step < step * 0.42 ? 0.05 : NaN;
	};

	// the case: a floppy drive in front, a line around it, vents on the sides
	box([-2.25, 2.25], [0, 0.95], [-2.5, 1.55], {
		front: (u, v) => {
			if (u > 2.75 && u < 4.05 && v > 0.5 && v < 0.6) return 0;
			if (u > 3.25 && u < 3.55 && v > 0.42 && v < 0.68) return 0.1;
			if (u > 0.25 && u < 0.45 && v > 0.45 && v < 0.6) return 0.1;
			return Math.abs(v - 0.24) < 0.025 ? 0.15 : NaN;
		},
		right: stripes(1.4, 3.6, 0.25, 0.8, 0.14),
		left: stripes(0.4, 2.6, 0.25, 0.8, 0.14)
	});

	// the foot of the monitor
	const ring = (r: number, y: number, i: number): Point => [
		r * Math.cos((i / 14) * 2 * Math.PI),
		y,
		-0.3 + r * Math.sin((i / 14) * 2 * Math.PI)
	];
	for (let i = 0; i < 14; i++)
		face(
			[ring(1.35, 0.96, i + 1), ring(1.35, 0.96, i), ring(0.95, 1.3, i), ring(0.95, 1.3, i + 1)],
			undefined,
			1
		);

	// the tube behind, narrower at the back, then the front of the monitor
	box(
		[-1.95, 1.95],
		[1.4, 4.9],
		[-2.3, 0.95],
		{
			right: stripes(1.3, 2.9, 1.5, 2.9, 0.2),
			left: stripes(0.35, 1.95, 1.5, 2.9, 0.2)
		},
		{ x: 0.5, y0: 0.3, y1: 0.45 }
	);
	box([-2.15, 2.15], [1.25, 5.05], [0.95, 1.5], {
		front: (u, v) => {
			const [x, y] = [(u - 0.5) / 3.3, (v - 1.02) / 2.38];
			if (x > 0 && x < 1 && y > 0 && y < 1) {
				// glass with round corners
				const [cx, cy] = [Math.abs(x - 0.5) * 3.3 - 1.4, Math.abs(y - 0.5) * 2.38 - 0.94];
				if (cx < 0 || cy < 0 || cx * cx + cy * cy < 0.0625) return paintScreen(x, 1 - y);
			}
			if (x > -0.045 && x < 1.045 && y > -0.06 && y < 1.06) return 0.32;
			if (Math.abs(v - 0.7) < 0.022) return 0.1;
			if ((u < 1.25 || u > 3.05) && u > 0.2 && u < 4.1 && v > 0.18 && v < 0.55)
				return (v - 0.18) % 0.1 < 0.045 ? 0.1 : NaN;
			if (Math.hypot(u - 2.65, v - 0.36) < 0.1) return 0;
			return NaN;
		}
	});

	// the keyboard, a wedge full of keys
	box(
		[-2.95, 1.45],
		[0, 0.42],
		[2.35, 4.05],
		{
			top: (u, v) => {
				if (u < 0.14 || u > 4.26 || v < 0.14 || v > 1.58) return NaN;
				const row = Math.floor((v - 0.14) / 0.36);
				const y = (v - 0.14) % 0.36;
				if (u > 3.12 && u < 3.3) return NaN;
				if (row === 0 && u > 0.9 && u < 2.4) return y < 0.1 ? 0 : 0.95;
				const x = (u - 0.14 + row * 0.09) % 0.36;
				return x < 0.1 || y < 0.1 ? 0 : 0.95;
			}
		},
		{ x: 0, y0: 0, y1: 0 },
		0.24
	);

	// the mouse
	const dome = (i: number, j: number): Point => {
		const [a, b] = [(i / 10) * 2 * Math.PI, (j / 4) * (Math.PI / 2)];
		return [
			2.45 + 0.38 * Math.cos(a) * Math.cos(b),
			0.34 * Math.sin(b),
			3.35 + 0.58 * Math.sin(a) * Math.cos(b)
		];
	};
	for (let i = 0; i < 10; i++)
		for (let j = 0; j < 4; j++)
			face([dome(i + 1, j), dome(i, j), dome(i, j + 1), dome(i + 1, j + 1)], undefined, 2);

	// its cable, lying on the desk
	const cable = (i: number, side: number): Point => {
		const s = i / 16;
		return [2.45 + 0.75 * Math.sin(s * 3.1) + side, 0.02, 2.8 - 1.7 * s];
	};
	for (let i = 0; i < 16; i++)
		face([cable(i, -0.05), cable(i, 0.05), cable(i + 1, 0.05), cable(i + 1, -0.05)], () => 0, 3);
	return faces;
}

/** Words on the screen of the computer, as a small grid of pixels. */
const WORDS = ['fiat', 'lux'];
const W = 33;
const H = 25;

function write() {
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const g = canvas.getContext('2d', { willReadFrequently: true })!;
	g.font = "11px 'Departure Mono', monospace";
	g.fillStyle = '#fff';
	WORDS.forEach((word, i) => g.fillText(word, 3, 11 + i * 11));
	const { data } = g.getImageData(0, 0, W, H);
	return Uint8Array.from({ length: W * H }, (_, i) => (data[i * 4 + 3] > 110 ? 1 : 0));
}

/** An old computer made of symbols. It is a solid, so it can turn towards the pointer. */
export const computer: Attachment<HTMLCanvasElement> = (canvas) => {
	const screen = new Screen(canvas, innerWidth < 800 ? 3.5 : 4);
	let words = new Uint8Array(W * H);
	let cursor = true;
	const faces = build((x, y) => {
		const [col, row] = [Math.floor(x * W), Math.floor(y * H)];
		if (words[row * W + col]) return 'text';
		return cursor && row > 12 && row < 22 && col > 23 && col < 30 ? 'text' : 'glow';
	});

	let unit = 0; // pixels per unit of the model
	let w = 0;
	let h = 0;
	let depth = new Float32Array(0);
	let tone = new Float32Array(0);
	let blue = new Uint8Array(0);
	let owner = new Int16Array(0);

	let [mx, my, tx, ty] = [0, 0, 0, 0];
	let touched = -1e9;
	let slip: { row: number; rows: number; by: number; until: number } | null = null;
	let nextSlip = 4000;
	let last = '';

	function render(yaw: number, pitch: number) {
		depth.fill(-1e9);
		owner.fill(-1);
		const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
		const { cellWidth, cellHeight } = screen;
		const [toX, toY] = [(unit * SX) / cellWidth, (unit * SY) / cellHeight];
		const place = ([x, y, z]: Point) => {
			const X = x * cy + z * sy;
			const Z = -x * sy + z * cy;
			const Y = (y - 2.1) * cp - Z * sp;
			const f = EYE / (EYE - (y - 2.1) * sp - Z * cp);
			return [X * f * toX, -Y * f * toY, f];
		};
		const placed = faces.map(({ corners }) => corners.map(place));

		// However it turns, it stays in the middle of its canvas.
		let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
		for (const [x, y] of placed.flat()) {
			left = Math.min(left, x);
			right = Math.max(right, x);
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
		}
		const [shiftX, shiftY] = [(w - left - right) / 2, (h - top - bottom) / 2];
		for (const point of placed.flat()) {
			point[0] += shiftX;
			point[1] += shiftY;
		}

		faces.forEach(({ uv, light, paint, part }, id) => {
			const p = placed[id];
			const area =
				(p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]);
			if (area >= 0) return; // facing away
			for (const [a, b, c] of [
				[0, 1, 2],
				[0, 2, 3]
			])
				triangle(a, b, c);

			function triangle(a: number, b: number, c: number) {
				const [A, B, C] = [p[a], p[b], p[c]];
				const all = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
				if (Math.abs(all) < 1e-6) return;
				const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5));
				const x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5));
				const y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5));
				const y1 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5));
				for (let y = y0; y <= y1; y++)
					for (let x = x0; x <= x1; x++) {
						const [X, Y] = [x + 0.5, y + 0.5];
						const j = ((C[0] - B[0]) * (Y - B[1]) - (X - B[0]) * (C[1] - B[1])) / all;
						const k = ((A[0] - C[0]) * (Y - C[1]) - (X - C[0]) * (A[1] - C[1])) / all;
						const l = 1 - j - k;
						if (j < 0 || k < 0 || l < 0) continue;
						const f = j * A[2] + k * B[2] + l * C[2];
						const i = y * w + x;
						if (f <= depth[i]) continue;
						depth[i] = f;
						owner[i] = part;
						blue[i] = 0;
						tone[i] = light;
						if (!paint) continue;
						const u = (j * A[2] * uv[a][0] + k * B[2] * uv[b][0] + l * C[2] * uv[c][0]) / f;
						const v = (j * A[2] * uv[a][1] + k * B[2] * uv[b][1] + l * C[2] * uv[c][1]) / f;
						const value = paint(u, v);
						if (value === 'glow') {
							blue[i] = 1;
							tone[i] = 0;
						} else if (value === 'text') {
							blue[i] = 2;
						} else if (value === value) tone[i] = light * (0.12 + 0.88 * value);
					}
			}
		});
	}

	const act: Act = {
		ready: true,
		gap: (t) => (t - touched < 1500 || slip ? 55 : 170),
		resize() {
			screen.resize();
			[w, h] = [screen.cols * SX, screen.rows * SY];
			depth = new Float32Array(w * h);
			tone = new Float32Array(w * h);
			blue = new Uint8Array(w * h);
			owner = new Int16Array(w * h);
			words = write();
			unit = Math.min(canvas.clientWidth / 11.3, canvas.clientHeight / 10.2);
			last = '';
		},
		draw(t) {
			const { cols, rows } = screen;
			if (!cols) return;
			if (t >= STILL) {
				mx = my = 0;
				cursor = true;
			} else {
				if (t - touched > 3000) {
					tx = Math.sin(t / 4300) * 0.55;
					ty = Math.sin(t / 6100) * 0.3;
				}
				mx += (tx - mx) * 0.16;
				my += (ty - my) * 0.16;
				cursor = Math.floor(t / 560) % 2 === 0;
				if (t > nextSlip) {
					slip = {
						row: Math.floor(Math.random() * rows * 0.8),
						rows: 2 + Math.floor(Math.random() * 5),
						by: Math.random() < 0.5 ? -5 : 6,
						until: t + 240
					};
					nextSlip = t + 3000 + Math.random() * 4500;
				}
				if (slip && t > slip.until) slip = null;
			}
			const X = Math.round(mx * 60) / 60;
			const Y = Math.round(my * 40) / 40;
			const key = [X, Y, cursor, slip?.row].join();
			if (key === last) return;
			last = key;
			render(-0.5 + X * 0.45, 0.36 + Y * 0.14);

			screen.clear();
			for (let row = 0; row < rows; row++) {
				const by = slip && row >= slip.row && row < slip.row + slip.rows ? slip.by : 0;
				for (let col = 0; col < cols; col++) {
					let [sum, covered, ink, glow, text] = [0, 0, 0, 0, 0];
					for (let q = 0; q < SX * SY; q++) {
						const i = (row * SY + Math.floor(q / SX)) * w + col * SX + (q % SX);
						const id = owner[i];
						if (id < 0) continue;
						covered++;
						if (blue[i] === 1) glow++;
						else if (blue[i] === 2) text++;
						else sum += tone[i];
						// a line wherever one face ends and another begins
						if (id !== (owner[i + 1] ?? -1) || id !== (owner[i + w] ?? -1)) ink++;
						else if (col > 0 && owner[i - 1] < 0) ink++;
					}
					if (!covered) continue;
					if (glow + text > covered / 2) {
						if (glow >= text) screen.put(col + by, row, 0.02 + 0.3 * (text / covered), true);
						continue;
					}
					const plain = covered - glow - text;
					const light = plain ? sum / plain : 0.5;
					screen.put(col + by, row, ink > 1 ? 0.06 : light, false);
				}
			}
			screen.flush();
		}
	};

	const move = (e: PointerEvent) => {
		const box = canvas.getBoundingClientRect();
		if (e.clientY < box.top - 200 || e.clientY > box.bottom + 200) return;
		touched = performance.now();
		tx = clamp((e.clientX - box.left - box.width / 2) / box.width);
		ty = clamp((e.clientY - box.top - box.height / 2) / box.height);
	};
	addEventListener('pointermove', move, { passive: true });
	addEventListener('pointerdown', move, { passive: true });
	const { leave } = perform(canvas, act);
	return () => {
		leave();
		removeEventListener('pointermove', move);
		removeEventListener('pointerdown', move);
	};
};
