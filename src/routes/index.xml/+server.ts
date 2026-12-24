import { feed } from '#lib/server/feed.ts';

export const prerender = true;

export const GET = () => feed('/index.xml');
