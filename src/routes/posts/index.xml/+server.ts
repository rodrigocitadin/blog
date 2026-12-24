import { feed } from '#lib/server/feed.ts';

export const prerender = true;

// Hugo served the same feed here too.
export const GET = () => feed('/posts/index.xml');
