import type { Attachment } from 'svelte/attachments';
import { isCalm } from './stage';

/** While the posts are swapping nothing else misbehaves. */
export const glitch = { busy: false };

/** One bad frame or two: a slice of the element jumps sideways and comes back. */
export function tear(el: Element) {
	if (glitch.busy || isCalm()) return;
	const cut = Math.round(Math.random() * 60);
	const by = 5 + Math.round(Math.random() * 7);
	const easing = 'steps(1, end)';
	el.animate(
		[
			{ transform: `translateX(${by}px)`, clipPath: `inset(0 -20px ${70 - cut}% -20px)`, easing },
			{ transform: `translateX(${-by}px)`, clipPath: `inset(${cut}% -20px 0 -20px)`, easing },
			{ transform: 'translateX(2px)', clipPath: 'inset(-120px)', easing },
			{ transform: 'none', clipPath: 'inset(-120px)' }
		],
		{ duration: 210 }
	);
}

const near = new Set<Element>();
let timer: ReturnType<typeof setInterval> | undefined;

function sometimes() {
	if (Math.random() > 0.8) return;
	const all = [...near];
	tear(all[Math.floor(Math.random() * all.length)]);
}

/** A picture or a title that misbehaves when it comes into view, and now and then while it is there. */
export const faulty: Attachment = (el) => {
	const leave = () => {
		near.delete(el);
		if (near.size) return;
		clearInterval(timer);
		timer = undefined;
	};
	const seen = new IntersectionObserver(
		([e]) => {
			if (!e.isIntersecting) leave();
			else if (!near.has(el)) {
				near.add(el);
				timer ??= setInterval(sometimes, 3000);
				setTimeout(() => near.has(el) && tear(el), 200 + Math.random() * 500);
			}
		},
		{ threshold: 0.15 }
	);
	seen.observe(el);
	return () => {
		seen.disconnect();
		leave();
	};
};
