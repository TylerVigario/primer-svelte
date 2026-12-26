import type { HTMLAttributes } from 'svelte/elements';

export type SkeletonTextProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Size of the text that the skeleton is replacing.
	 *
	 * @default 'bodyMedium'
	 */
	size?:
		| 'display'
		| 'titleLarge'
		| 'titleMedium'
		| 'titleSmall'
		| 'bodyLarge'
		| 'bodyMedium'
		| 'bodySmall'
		| 'subtitle';
	/**
	 * Number of lines of skeleton text to render.
	 *
	 * @default 1
	 */
	lines?: number;
	/**
	 * Maximum width that the line(s) of skeleton text can take up. Accepts any valid CSS `max-width`
	 * value. Numbers are treated as pixels.
	 */
	maxWidth?: string | number;
	/**
	 * Height of each line, in place of its size's. Accepts any valid CSS `height` value. Numbers are
	 * treated as pixels.
	 */
	height?: string | number;
	/** Width of each line. Accepts any valid CSS `width` value. Numbers are treated as pixels. */
	width?: string | number;
	/** The div drawn, or that of the last line of several, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};
