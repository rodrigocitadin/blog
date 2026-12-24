import type { Attachment } from 'svelte/attachments';
import { Screen } from './screen';
import type { Shape } from './shapes';
import { perform, STILL, type Act } from './stage';

const clamp = (x: number) => Math.max(-1, Math.min(1, x));
const FAR = -1e9;

/** Draws a solid with symbols on a canvas. It turns by itself and leans towards the pointer. */
export function solid(make: () => Shape): Attachment<HTMLCanvasElement> {
	return (canvas) => {
		const { points, reach, isBlue, turn } = make();
		const screen = new Screen(canvas);
		let depth = new Float32Array(0);
		let tone = new Float32Array(0);
		let blue = new Uint8Array(0);
		let [mx, my, tx, ty] = [0, 0, 0, 0];
		let middle = 0;
		let slip: { row: number; rows: number; by: number; until: number } | null = null;
		let nextSlip = 3000;

		const act: Act = {
			ready: true,
			gap: () => 66,
			resize: () => screen.resize(),
			draw(t) {
				const { cols, rows, cellWidth, cellHeight } = screen;
				if (!cols) return;
				if (t >= STILL) t = 1200;
				if (depth.length !== cols * rows) {
					depth = new Float32Array(cols * rows);
					tone = new Float32Array(cols * rows);
					blue = new Uint8Array(cols * rows);
				}
				mx += (tx - mx) * 0.12;
				my += (ty - my) * 0.12;
				if (t > nextSlip) {
					slip = {
						row: Math.floor(Math.random() * rows),
						rows: 1 + Math.floor(Math.random() * 4),
						by: Math.random() < 0.5 ? -4 : 5,
						until: t + 240
					};
					nextSlip = t + 2500 + Math.random() * 4500;
				}
				if (slip && t > slip.until) slip = null;

				// However it turns, its middle stays level with the middle of the text beside it.
				const found = project(t, middle);
				if (Math.abs(found - middle) > 1) project(t, found);
				middle = found;

				screen.clear();
				for (let row = 0, i = 0; row < rows; row++) {
					const by = slip && row >= slip.row && row < slip.row + slip.rows ? slip.by : 0;
					for (let col = 0; col < cols; col++, i++)
						if (depth[i] > FAR)
							screen.put(col + by, row, blue[i] ? tone[i] * 0.6 : tone[i], blue[i] === 1);
				}
				screen.flush();

				/** Fills depth, tone and blue. Returns the row, from the centre, where the solid's middle falls. */
				function project(t: number, shift: number) {
					depth.fill(FAR);
					const [tilt, sway, spin] = turn(t);
					const A = tilt + my * 0.3;
					const B = sway + mx * 0.45;
					const [ca, sa, cb, sb] = [Math.cos(A), Math.sin(A), Math.cos(B), Math.sin(B)];
					const [cc, sc] = [Math.cos(spin), Math.sin(spin)];
					// spin on its own axis, then tilt
					const m0 = cb * cc;
					const m1 = -cb * sc;
					const m2 = sb;
					const m3 = ca * sc + sa * sb * cc;
					const m4 = ca * cc - sa * sb * sc;
					const m5 = -sa * cb;
					const m6 = sa * sc - ca * sb * cc;
					const m7 = sa * cc + ca * sb * sc;
					const m8 = ca * cb;
					const scale = (Math.min(cols * cellWidth, rows * cellHeight) / 2 / reach) * 0.93;
					let top = Infinity;
					let bottom = -Infinity;
					for (let q = 0; q < points.length; q += 7) {
						const nx = points[q + 3];
						const ny = points[q + 4];
						const nz = points[q + 5];
						const front = m6 * nx + m7 * ny + m8 * nz;
						if (front < -0.1) continue; // facing away
						const x = points[q];
						const y = points[q + 1];
						const z = points[q + 2];
						const Z = m6 * x + m7 * y + m8 * z;
						const f = (9 / (9 - Z)) * scale;
						const v = ((m3 * x + m4 * y + m5 * z) * f) / cellHeight;
						if (v < top) top = v;
						if (v > bottom) bottom = v;
						const col = Math.floor(((m0 * x + m1 * y + m2 * z) * f) / cellWidth + cols / 2);
						const row = Math.floor(v - shift + rows / 2);
						if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
						const i = row * cols + col;
						if (Z <= depth[i]) continue;
						depth[i] = Z;
						const light =
							-0.5 * (m0 * nx + m1 * ny + m2 * nz) -
							0.6 * (m3 * nx + m4 * ny + m5 * nz) +
							0.62 * front;
						tone[i] = 0.08 + 0.84 * Math.max(0, light);
						blue[i] = isBlue(points[q + 6], t) ? 1 : 0;
					}
					return (top + bottom) / 2;
				}
			}
		};

		const move = (e: PointerEvent) => {
			const box = canvas.getBoundingClientRect();
			if (e.clientY < box.top - 200 || e.clientY > box.bottom + 200) return;
			tx = clamp((e.clientX - box.left - box.width / 2) / box.width);
			ty = clamp((e.clientY - box.top - box.height / 2) / box.height);
		};
		addEventListener('pointermove', move, { passive: true });
		const { leave } = perform(canvas, act);
		return () => {
			leave();
			removeEventListener('pointermove', move);
		};
	};
}
