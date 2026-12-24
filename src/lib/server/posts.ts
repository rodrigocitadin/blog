import { parse } from 'smol-toml';
import { figureNames, type FigureName } from '#lib/figures.ts';
import { firstSentence, render } from './markdown.ts';

export interface PostSummary {
	slug: string;
	title: string;
	/** Year, month and day: 2026-10-18. */
	date: string;
	description: string;
	draft: boolean;
	figure: FigureName;
}

const files = import.meta.glob<string>('/content/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const all = Object.entries(files)
	.map(([path, raw]) => {
		const [, front, body] = raw.match(/^\+\+\+\n([\s\S]*?)\n\+\+\+\n?([\s\S]*)$/) ?? [];
		if (front === undefined) throw new Error(`${path}: no TOML front matter`);
		const meta = parse(front);
		return { path, slug: path.split('/').pop()!.replace(/\.md$/, ''), meta, body };
	})
	.map(({ path, slug, meta, body }) => {
		const date = String(meta.date);
		if (!/^\d{4}-\d{2}-\d{2}/.test(date)) throw new Error(`${path}: date should be 2026-10-18`);
		if (meta.figure !== undefined && !figureNames.includes(meta.figure as FigureName))
			throw new Error(`${path}: figure should be one of ${figureNames.join(', ')}`);
		return {
			slug,
			title: String(meta.title),
			date: date.slice(0, 10),
			description: String(meta.description ?? firstSentence(body)),
			draft: meta.draft === true,
			figure: meta.figure as FigureName | undefined,
			toc: meta.toc === true,
			body
		};
	})
	// Drafts are only there while writing.
	.filter((post) => !post.draft || import.meta.env.DEV)
	.sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug))
	.map((post, i) => ({ ...post, figure: post.figure ?? figureNames[i % figureNames.length] }))
	.reverse();

const summary = ({ body, toc, ...post }: (typeof all)[number]): PostSummary => post;

/** Newest first. */
export const posts = all.map(summary);

export function getPost(slug: string) {
	const i = all.findIndex((post) => post.slug === slug);
	if (i < 0) return;
	const { html, headings } = render(all[i].body);
	return {
		post: summary(all[i]),
		html,
		headings: all[i].toc ? headings : [],
		newer: i > 0 ? posts[i - 1] : undefined,
		older: posts[i + 1]
	};
}
