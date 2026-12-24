export const site = {
	url: 'https://www.citadin.cc',
	title: 'Citadin',
	tagline: 'Software, Mathematics and the Sacred',
	description:
		'Software, Mathematics and the Sacred. Posts and projects by Rodrigo Citadin, who writes backend software and learns by rebuilding.',
	github: 'https://github.com/rodrigocitadin'
};

export const contacts = [
	{
		name: 'Email',
		label: 'rodrigocitadin.dev@gmail.com',
		href: 'mailto:rodrigocitadin.dev@gmail.com'
	},
	{ name: 'GitHub', label: 'rodrigocitadin', href: site.github },
	{ name: 'RSS', label: 'index.xml', href: '/index.xml' },
	{ name: 'Top', label: 'start again', href: '#top' }
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 2026-10-18 → 18 Oct 2026, with no time zone involved. */
export function longDate(date: string) {
	const [year, month, day] = date.split('-').map(Number);
	return `${day} ${months[month - 1]} ${year}`;
}
