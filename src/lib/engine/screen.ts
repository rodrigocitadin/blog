const RAMP = '@8&θπ∂≠√+=÷:·';
const TONES = 26;
const BLUE = 32;

/** A screen of characters on a canvas. It only repaints the cells that differ from the last frame. */
export class Screen {
	cols = 0;
	rows = 0;
	cellWidth = 5;
	cellHeight = 7.5;

	#canvas: HTMLCanvasElement;
	#g: CanvasRenderingContext2D;
	#density = 2;
	#atlas = document.createElement('canvas');
	#now = new Uint8Array(0);
	#shown = new Uint8Array(0);

	/** The width of a character. Small canvases always use the smallest. */
	#size: number;

	constructor(canvas: HTMLCanvasElement, size = 5) {
		this.#canvas = canvas;
		this.#size = size;
		this.#g = canvas.getContext('2d')!;
	}

	resize() {
		const width = this.#canvas.clientWidth;
		const height = this.#canvas.clientHeight;
		if (!width) return;
		const cw = (this.cellWidth = width < 430 ? 3.5 : this.#size);
		const ch = (this.cellHeight = cw * 1.5);
		const d = (this.#density = cw < 4 ? 4 : 2);
		this.cols = Math.floor(width / cw);
		this.rows = Math.floor(height / ch);
		this.#canvas.width = this.cols * cw * d;
		this.#canvas.height = this.rows * ch * d;
		this.#now = new Uint8Array(this.cols * this.rows);
		this.#shown = new Uint8Array(this.#now.length);

		// Every symbol in every tone, once in ink and once in blue.
		this.#atlas.width = TONES * cw * d;
		this.#atlas.height = 2 * ch * d;
		const a = this.#atlas.getContext('2d')!;
		a.scale(d, d);
		a.font = `${cw * 1.58}px 'Departure Mono', monospace`;
		['#15161a', '#1c35c9'].forEach((paint, row) => {
			a.fillStyle = paint;
			for (let i = 0; i < TONES; i++) {
				const tone = i / TONES;
				const x = i * cw;
				const y = row * ch;
				a.save();
				a.beginPath();
				a.rect(x, y, cw, ch);
				a.clip();
				if (tone < 0.3) {
					a.globalAlpha = 0.85 - 2.2 * tone;
					a.fillRect(x, y, cw, ch);
				}
				a.globalAlpha = 1 - 0.5 * tone;
				const symbol = Math.min(RAMP.length - 1, Math.floor(tone * (RAMP.length + 1)));
				a.fillText(RAMP[symbol], x, y + ch * 0.845);
				a.restore();
			}
		});
	}

	clear() {
		this.#now.fill(0);
	}

	/** Tone goes from 0, solid, to 1, almost nothing. */
	put(col: number, row: number, tone: number, blue: boolean) {
		if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
		const step = Math.max(0, Math.min(TONES - 1, Math.floor(tone * TONES)));
		this.#now[row * this.cols + col] = 1 + step + (blue ? BLUE : 0);
	}

	flush() {
		const w = this.cellWidth * this.#density;
		const h = this.cellHeight * this.#density;
		for (let row = 0, i = 0; row < this.rows; row++)
			for (let col = 0; col < this.cols; col++, i++) {
				const value = this.#now[i];
				if (value === this.#shown[i]) continue;
				if (this.#shown[i]) this.#g.clearRect(col * w, row * h, w, h);
				if (value)
					this.#g.drawImage(
						this.#atlas,
						((value & 31) - 1) * w,
						(value >> 5) * h,
						w,
						h,
						col * w,
						row * h,
						w,
						h
					);
				this.#shown[i] = value;
			}
	}
}
