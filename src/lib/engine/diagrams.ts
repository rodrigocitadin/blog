import type { Attachment } from 'svelte/attachments';

/** Draws the Mermaid diagrams of a post. The library is large, so only posts with diagrams load it. */
export const diagrams: Attachment<HTMLElement> = (el) => {
	const nodes = [...el.querySelectorAll<HTMLElement>('pre.mermaid')];
	if (!nodes.length) return;
	Promise.all([import('mermaid'), document.fonts.load("16px 'Departure Mono'")])
		.then(([{ default: mermaid }]) => {
			mermaid.initialize({
				startOnLoad: false,
				theme: 'base',
				themeVariables: {
					fontFamily: "'Departure Mono', monospace",
					fontSize: '16px',
					background: '#ffffff',
					primaryColor: '#ffffff',
					primaryTextColor: '#15161a',
					primaryBorderColor: '#15161a',
					secondaryColor: '#ffffff',
					tertiaryColor: '#ffffff',
					lineColor: '#1c35c9',
					edgeLabelBackground: '#ffffff',
					noteBkgColor: '#ffffff',
					noteTextColor: '#15161a',
					noteBorderColor: '#1c35c9'
				}
			});
			return mermaid.run({ nodes: nodes.filter((node) => node.isConnected) });
		})
		.then(() => {
			// A wide diagram shrinks to fit, but only while it can be read. After that it scrolls.
			for (const svg of el.querySelectorAll<SVGSVGElement>('pre.mermaid svg'))
				svg.style.minWidth = `${svg.viewBox.baseVal.width * 0.75}px`;
		})
		// The source of the diagram stays on the page, and it is readable.
		.catch((reason) => console.error('A diagram could not be drawn', reason));
};
