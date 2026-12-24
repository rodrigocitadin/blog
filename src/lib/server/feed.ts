import { site } from '#lib/site.ts';
import { posts } from './posts.ts';

const escape = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const rfc822 = (date: string) => new Date(date).toUTCString().replace('GMT', '+0000');

/** RSS 2.0. Links and ids are the ones the site has always had, so readers don't see old posts as new. */
export function feed(path: string) {
	const items = posts
		.filter((post) => !post.draft)
		.map(({ slug, title, date, description }) => {
			const url = `${site.url}/posts/${slug}/`;
			return `<item>
<title>${escape(title)}</title>
<link>${url}</link>
<pubDate>${rfc822(date)}</pubDate>
<guid>${url}</guid>
<description>${escape(description)}</description>
</item>`;
		});
	const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(site.title)}</title>
<link>${site.url}/</link>
<description>${escape(site.description)}</description>
<language>en-us</language>
<atom:link href="${site.url}${path}" rel="self" type="application/rss+xml" />
${items.join('\n')}
</channel>
</rss>
`;
	return new Response(xml, { headers: { 'content-type': 'application/xml' } });
}
