import type { HTMLAttributes } from 'svelte/elements';

export type SkeletonBoxProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Height of the skeleton "box". Accepts any valid CSS `height` value. Numbers are treated as
	 * pixels.
	 *
	 * @default '1rem'
	 */
	height?: string | number;
	/**
	 * Width of the skeleton "box". Accepts any valid CSS `width` value. Numbers are treated as
	 * pixels.
	 */
	width?: string | number;
	/**
	 * Controls whether and how long to delay rendering the SkeletonBox. Set to 'short' to delay by
	 * 300ms, 'long' to delay by 1000ms, or provide a custom number of milliseconds.
	 */
	delay?: 'short' | 'long' | number;
	'data-component'?: string;
	/** The div drawn, bound with `bind:ref`. There is none while it waits out its delay. */
	ref?: HTMLDivElement | null;
};
