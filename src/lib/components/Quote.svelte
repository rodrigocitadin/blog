<script lang="ts">
	import { scatter } from '#lib/engine/letters.ts';

	interface Props {
		latin: string;
		english: string;
		source: string;
		/** Under a section title, where it should not compete with it. */
		small?: boolean;
	}
	let { latin, english, source, small = false }: Props = $props();
</script>

<figure class={{ small }}>
	<blockquote lang="la" {...scatter}>{latin}</blockquote>
	<figcaption class="mono" {...scatter}>{english}<br />{source}</figcaption>
</figure>

<style>
	figure {
		margin: 0;
	}
	blockquote {
		margin: 0;
		font-size: clamp(30px, 3.7vw, 46px);
		line-height: 1.14;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	figcaption {
		margin-top: 16px;
		color: var(--grey);
		text-wrap: pretty;
	}
	.small {
		max-width: 560px;
	}
	.small blockquote {
		font-size: clamp(24px, 2.4vw, 30px);
	}
</style>
