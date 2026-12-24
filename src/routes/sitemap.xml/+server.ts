import { posts } from '#lib/server/posts.ts';
import { site } from '#lib/site.ts';

export const prerender = true;

export function GET() {
	const published = posts.filter((post) => !post.draft);
	const urls = [
		{ path: '/', date: published[0].date },
		{ path: '/posts/', date: published[0].date },
		...published.map(({ slug, date }) => ({ path: `/posts/${slug}/`, date }))
	].map(({ path, date }) => `<url><loc>${site.url}${path}</loc><lastmod>${date}</lastmod></url>`);
	return new Response(
		`<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
		{ headers: { 'content-type': 'application/xml' } }
	);
}
