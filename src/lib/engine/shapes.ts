export interface Shape {
	/** Seven numbers per point: position, normal, and a parameter that decides what is blue. */
	points: Float32Array;
	/** Distance from the centre to the farthest point, with some air. */
	reach: number;
	isBlue(parameter: number, t: number): boolean;
	/** Angles at a moment: tilt, turn, and spin around its own axis. */
	turn(t: number): [number, number, number];
}

const TAU = 2 * Math.PI;

/** T(2,3): a tube around the curve written next to it. */
export function knot(): Shape {
	const out: number[] = [];
	const along = 700;
	const around = 60;
	const radius = 0.46;
	for (let i = 0; i < along; i++) {
		const t = (i / along) * TAU;
		const k = 2 + Math.cos(3 * t);
		const d = -3 * Math.sin(3 * t);
		// the tangent, then two directions across it
		let a = d * Math.cos(2 * t) - 2 * k * Math.sin(2 * t);
		let b = d * Math.sin(2 * t) + 2 * k * Math.cos(2 * t);
		let c = 3 * Math.cos(3 * t);
		const length = Math.hypot(a, b, c);
		a /= length;
		b /= length;
		c /= length;
		const flat = Math.hypot(a, b);
		const bx = b / flat;
		const by = -a / flat;
		const nx = by * c;
		const ny = -bx * c;
		const nz = bx * b - by * a;
		for (let j = 0; j < around; j++) {
			const p = Math.cos((j / around) * TAU);
			const q = Math.sin((j / around) * TAU);
			const x = p * bx + q * nx;
			const y = p * by + q * ny;
			const z = q * nz;
			out.push(
				k * Math.cos(2 * t) + radius * x,
				k * Math.sin(2 * t) + radius * y,
				Math.sin(3 * t) + radius * z,
				x,
				y,
				z,
				i / along
			);
		}
	}
	return {
		points: new Float32Array(out),
		reach: 3.55,
		isBlue: (u, t) => {
			const d = (u - t / 9000) % 1;
			return (d < 0 ? d + 1 : d) > 0.93;
		},
		turn: (t) => [Math.sin(t / 3700) * 0.5, Math.sin(t / 2300) * 0.75, t / 4200]
	};
}

/** S¹ × S¹. The two circles it is made of are the blue ones. */
export function torus(): Shape {
	const out: number[] = [];
	const along = 380;
	const around = 130;
	for (let i = 0; i < along; i++)
		for (let j = 0; j < around; j++) {
			const a = Math.cos((i / along) * TAU);
			const b = Math.sin((i / along) * TAU);
			const c = Math.cos((j / around) * TAU);
			const d = Math.sin((j / around) * TAU);
			const circle = i < 6 || Math.abs(j - 32) < 3 ? 1 : 0;
			out.push((2 + 0.8 * c) * a, (2 + 0.8 * c) * b, 0.8 * d, c * a, c * b, d, circle);
		}
	return {
		points: new Float32Array(out),
		reach: 3,
		isBlue: (circle) => circle > 0.5,
		turn: (t) => [0.7 + Math.sin(t / 5200) * 0.2, Math.sin(t / 4300) * 0.3, t / 3300]
	};
}
