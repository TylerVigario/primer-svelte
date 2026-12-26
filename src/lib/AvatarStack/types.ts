import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

export interface AvatarStackProps {
	/**
	 * Align the avatars to the right
	 *
	 * @default false
	 */
	alignRight?: boolean;
	/**
	 * Do not spread the avatars on hover
	 *
	 * @default false
	 */
	disableExpand?: boolean;
	/**
	 * The style of overlapping avatars. `'cascade'` increases the overlap for 3rd+ avatars, while
	 * `'stack'` uses a uniform overlap.
	 *
	 * @default 'cascade'
	 */
	variant?: 'cascade' | 'stack';
	/**
	 * The shape of the avatars.
	 *
	 * @default 'circle'
	 */
	shape?: 'circle' | 'square';
	/**
	 * The size of the avatars in pixels. When omitted, the smallest `size` of the Avatars and
	 * SkeletonAvatars inside is used, which a page drawn on the server only takes up once it hydrates.
	 */
	size?: number | ResponsiveValue<number>;
	/** Class name for custom styling. */
	class?: ClassValue;
	/** A set of Avatar components to stack */
	children?: Snippet;
	/** Inline styles for the AvatarStack container. */
	style?: string | null;
}
