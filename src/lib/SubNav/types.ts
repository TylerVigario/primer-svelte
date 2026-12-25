import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

export type SubNavProps = HTMLAttributes<HTMLElement> & {
	/**
	 * Place another element, such as a button, to the opposite side of the navigation items.
	 */
	actions?: Snippet;
	/**
	 * Used to set the `aria-label` on the top level `<nav>` element.
	 */
	label?: string;
	/** The nav drawn, bound with `bind:ref`. */
	ref?: HTMLElement | null;
};

export type SubNavLinksProps = HTMLAttributes<HTMLDivElement> & {
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type SubNavLinkProps = HTMLAnchorAttributes & {
	/**
	 * Whether this item represents the current page. Sets `aria-current` and the selected styles.
	 */
	selected?: boolean;
	/** The a drawn, bound with `bind:ref`. */
	ref?: HTMLAnchorElement | null;
};
