import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type BreadcrumbsProps = HTMLAttributes<HTMLElement> & {
	/** The `Breadcrumbs.Item`s. */
	children?: Snippet;
	/**
	 * What it does with crumbs that there is no room for.
	 *
	 * - `"wrap"` - They go on more lines.
	 * - `"menu"` - The first ones go in a menu, and so do all but the last four.
	 * - `"menu-with-root"` - The menu comes after the first one, and has all but that one and the last three.
	 *
	 * @default 'wrap'
	 */
	overflow?: 'wrap' | 'menu' | 'menu-with-root';
	/**
	 * How it looks. In `"spacious"`, crumbs have more room around them, and the color of text.
	 *
	 * @default 'normal'
	 */
	variant?: 'normal' | 'spacious';
};

type ItemOwnProps = {
	/** The crumb's label. It is drawn again in the menu, while there is no room for it. */
	children?: Snippet;
	/**
	 * Whether this item represents the current page. Sets `aria-current="page"` for accessibility.
	 *
	 * @default false
	 */
	selected?: boolean;
};

export type BreadcrumbsItemProps<As extends keyof SvelteHTMLElements = 'a'> = ItemOwnProps &
	Omit<SvelteHTMLElements[As], keyof ItemOwnProps> & {
		/**
		 * The element drawn for the crumb, which should be a link.
		 *
		 * @default 'a'
		 */
		as?: As;
		/** The link, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};
