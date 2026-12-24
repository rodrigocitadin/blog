import francis from '#lib/art/francis-square.webp';
import martyrs from '#lib/art/martyrs-square.webp';
import pieta from '#lib/art/pieta-square.webp';
import throne from '#lib/art/throne-square.webp';

export interface Figure {
	src: string;
	alt: string;
}

/** One square painting per post. Pick one with `figure` in a post. */
export const figures = {
	throne: {
		src: throne,
		alt: 'The Virgin enthroned with the Child, among saints and angels on a gold ground'
	},
	martyrs: {
		src: martyrs,
		alt: 'Saint Cosmas, Saint Damian and Saint Peter Martyr beside an angel'
	},
	pieta: {
		src: pieta,
		alt: 'The dead Christ mourned by Mary and the saints at the foot of the cross'
	},
	francis: {
		src: francis,
		alt: 'Saint Francis holding a book, between two saints and an angel'
	}
} satisfies Record<string, Figure>;

export type FigureName = keyof typeof figures;
export const figureNames = Object.keys(figures) as FigureName[];
