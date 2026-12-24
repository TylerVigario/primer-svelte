import type { HTMLImgAttributes } from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

export type AvatarProps = Omit<HTMLImgAttributes, 'src' | 'alt'> & {
	/**
	 * Sets the width and height of the avatar in pixels. Given for each viewport range, wide is
	 * regular where it is left out, and the others are the default.
	 *
	 * @default 20
	 */
	size?: number | ResponsiveValue<number>;
	/**
	 * Sets the shape of the avatar to a square if true. If false, the avatar will be circular.
	 *
	 * @default false
	 */
	square?: boolean;
	/** URL of the avatar image. */
	src: string;
	/**
	 * Provide alt text when the Avatar is used without the user's name next to it.
	 *
	 * @default ''
	 */
	alt?: string;
	/** The img drawn, bound with `bind:ref`. */
	ref?: HTMLImageElement | null;
};
