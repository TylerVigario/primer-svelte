import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** The elements a Heading can draw. */
export type HeadingLevels = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
	/**
	 * The heading level to render.
	 *
	 * @default 'h2'
	 */
	as?: HeadingLevels;
	/** Sets the font size of the heading independently of its level. */
	variant?: 'large' | 'medium' | 'small';
	children?: Snippet;
	/** The element drawn, bound with `bind:ref`. */
	ref?: HTMLHeadingElement | null;
};
