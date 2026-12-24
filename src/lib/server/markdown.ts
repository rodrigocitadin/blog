import fs from 'node:fs';
import { katex } from '@mdit/plugin-katex';
import GithubSlugger from 'github-slugger';
import MarkdownIt from 'markdown-it';
import { createHighlighter, type ThemeRegistration } from 'shiki';

export interface Heading {
	id: string;
	text: string;
	children: Heading[];
}

/** Ink, grey and the one colour. */
const theme: ThemeRegistration = {
	name: 'citadin',
	type: 'light',
	fg: '#15161a',
	bg: '#ffffff',
	settings: [
		{ scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#55585e' } },
		{
			scope: ['keyword', 'storage', 'constant.language', 'variable.language'],
			settings: { foreground: '#1c35c9' }
		},
		{
			scope: ['keyword.operator', 'storage.type.function.arrow'],
			settings: { foreground: '#15161a' }
		}
	]
};
const languages = ['go', 'rust', 'ts', 'tsx'];
const highlighter = await createHighlighter({ themes: [theme], langs: languages });

const escape = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const md = new MarkdownIt({ html: true, linkify: true, typographer: true }).use(katex, {
	// A broken formula shows in red while writing, and stops the build.
	throwOnError: import.meta.env.PROD,
	strict: false
});

md.renderer.rules.fence = (tokens, i) => {
	const { content, info } = tokens[i];
	const lang = info.trim().split(/\s+/)[0];
	if (lang === 'mermaid') return `<pre class="mermaid">${escape(content)}</pre>\n`;
	return highlighter.codeToHtml(content.trimEnd(), {
		lang: languages.includes(lang) ? lang : 'text',
		theme: 'citadin'
	});
};

// Raw HTML is left out, as in Hugo. The posts only have it as comments to the author.
md.renderer.rules.html_block = md.renderer.rules.html_inline = () => '';

md.renderer.rules.table_open = () => '<div class="table"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';

// ![alt](/images/x.png#small) and #full pick a size, as they did in the Hugo theme.
md.renderer.rules.image = (tokens, i) => {
	const token = tokens[i];
	const [src, size = ''] = String(token.attrGet('src')).split('#');
	const box = measure(src);
	return (
		`<img src="${escape(src)}" alt="${escape(token.content)}" loading="lazy"` +
		(size ? ` class="${escape(size)}"` : '') +
		(box ? ` width="${box.width}" height="${box.height}"` : '') +
		'>'
	);
};

/** The size of a PNG in static/, so that the page does not jump when it loads. */
function measure(src: string) {
	const path = `static${decodeURIComponent(src)}`;
	if (!src.startsWith('/') || !src.endsWith('.png') || !fs.existsSync(path)) return;
	const head = fs.readFileSync(path);
	return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
}

export function render(source: string) {
	const tokens = md.parse(source, {});
	const slugger = new GithubSlugger();
	const headings: Heading[] = [];
	tokens.forEach((token, i) => {
		if (token.type !== 'heading_open') return;
		const text = (tokens[i + 1].children ?? []).map((child) => child.content).join('');
		const id = slugger.slug(text);
		token.attrSet('id', id);
		const heading = { id, text, children: [] };
		if (token.tag === 'h2') headings.push(heading);
		else if (token.tag === 'h3') (headings.at(-1)?.children ?? headings).push(heading);
	});
	return { html: md.renderer.render(tokens, md.options, {}), headings };
}

/** The opening sentence, for posts without a description. */
export function firstSentence(source: string) {
	const inline = md.parse(source, {}).find((token) => token.type === 'inline');
	const text = (inline?.children ?? [])
		.map((child) => (child.type === 'softbreak' ? ' ' : child.content))
		.join('');
	return text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
}
