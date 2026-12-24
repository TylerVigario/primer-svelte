import type { SvelteHTMLElements } from 'svelte/elements';
import type Link from '../Link/Link.svelte';
import type { LinkElement, LinkProps } from '../Link/types.js';

type TruncateOwnProps = {
	/** The full text, set as the element's `title` attribute. */
	title: string;
	/**
	 * Displays text as inline block and vertical aligns to the top.
	 *
	 * @default false
	 */
	inline?: boolean;
	/**
	 * Allows the truncated text to be displayed on hover.
	 *
	 * @default false
	 */
	expandable?: boolean;
	/**
	 * Sets the max-width of the text. Numbers are treated as pixels.
	 *
	 * @default 125
	 */
	maxWidth?: number | string;
	/** Inline styles for the element */
	style?: string | null;
};

/** What a Truncate can be drawn as: an element, by its name, or a Link. */
export type TruncateAs = keyof SvelteHTMLElements | typeof Link;

/** The element a Truncate draws, by its `as`. */
export type TruncateElement<As> = As extends typeof Link ? HTMLAnchorElement : LinkElement<As>;

/** A Truncate's props, with the attributes of the element, or the props of the Link, it draws. */
export type TruncateProps<As extends TruncateAs = 'div'> = TruncateOwnProps &
	SvelteHTMLElements[As extends keyof SvelteHTMLElements ? As : 'a'] &
	(As extends typeof Link ? Pick<LinkProps, 'muted' | 'hoverColor'> : unknown) & {
		/**
		 * The element drawn, by its name, or Link.
		 *
		 * @default 'div'
		 */
		as?: As;
		/** The element drawn, bound with `bind:ref`. */
		ref?: TruncateElement<As> | null;
	};
