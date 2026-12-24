import type { Handle } from '@sveltejs/kit/hooks';

/** The three fonts every page starts with. The others wait until a text needs them. */
const fonts = /(redaction-latin-400-normal|redaction-100-latin|departure-mono-latin)/;

export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		preload: ({ type, path }) => type === 'js' || type === 'css' || fonts.test(path)
	});
