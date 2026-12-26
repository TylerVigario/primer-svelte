import type { HTMLAttributes } from 'svelte/elements';
import type { AvatarProps } from '../Avatar/types.js';

export type SkeletonAvatarProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Sets the width and height of the skeleton avatar in pixels. Given for each viewport range, wide
	 * is regular where it is left out, and the others are the default.
	 *
	 * @default 20
	 */
	size?: AvatarProps['size'];
	/**
	 * Sets the shape of the skeleton avatar to a square if true. If false, the skeleton avatar will be
	 * circular.
	 *
	 * @default false
	 */
	square?: AvatarProps['square'];
	/** Its height, in place of its size's. Accepts any valid CSS `height` value, or pixels. */
	height?: string | number;
	/** Its width, in place of its size's. Accepts any valid CSS `width` value, or pixels. */
	width?: string | number;
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};
