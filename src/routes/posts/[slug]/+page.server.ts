import { error } from '@sveltejs/kit';
import { getPost, posts } from '#lib/server/posts.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => posts.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) =>
	getPost(params.slug) ?? error(404, 'There is no such post');
