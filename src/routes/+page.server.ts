import { posts } from '#lib/server/posts.ts';

export const load = () => ({ posts: posts.filter((post) => !post.draft).slice(0, 4) });
