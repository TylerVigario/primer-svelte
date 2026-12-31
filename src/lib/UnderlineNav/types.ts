import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type UnderlineNavProps = Omit<HTMLAttributes<HTMLElement>, 'aria-label'> & {
	/** The `UnderlineNav.Item`s. */
	children?: Snippet;
	/**
	 * A unique name for the rendered nav landmark. It is also used for a visually hidden heading,
	 * "_aria-label_ navigation", rendered before the landmark.
	 */
	'aria-label': string;
	/**
	 * The element drawn around the items.
	 *
	 * @default 'nav'
	 */
	as?: keyof HTMLElementTagNameMap;
	/**
	 * Loading state for all counters. It displays loading animation for the counter of each item that has one
	 * until all are resolved. It is needed to prevent multiple layout shift.
	 *
	 * @default false
	 */
	loadingCounters?: boolean;
	/**
	 * `inset` children are offset horizontally from container edges. `flush` children are flush horizontally
	 * with container edges, which aligns the tabs with the content above and below them.
	 *
	 * @default 'inset'
	 */
	variant?: 'inset' | 'flush';
	/**
	 * Controls the container width below which icons are hidden to save space. To keep icons visible in a
	 * narrow container, use a smaller breakpoint such as `xsmall`, or set to `null` to always show icons.
	 *
	 * @default 'medium'
	 */
	hideIconsBreakpoint?: 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge' | null;
	/** The nav, bound with `bind:ref`. */
	ref?: HTMLElement | null;
};

type ItemOwnProps = {
	/**
	 * The item's label. It is drawn more than once: a second time to keep room for it in bold, and again in
	 * the menu while there is no room for the item.
	 */
	children?: Snippet;
	/**
	 * Called when the item is selected by click, Enter, or Space, unless the app's `onclick` prevented the
	 * event's default.
	 */
	onSelect?: (event: MouseEvent | KeyboardEvent) => void;
	/**
	 * Set `aria-current` to `"page"` to indicate that the item represents the current page. Set
	 * `aria-current` to `"location"` to indicate that the item represents the current location on a page.
	 * For more information about `aria-current`, see
	 * [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current).
	 *
	 * @default false
	 */
	'aria-current'?:
		'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false' | boolean | null;
	/** An icon, or something like it, before the item's label. */
	leadingVisual?: Snippet;
	/** The number to display in the counter label. */
	counter?: number | string | null;
};

export type UnderlineNavItemProps<As extends keyof SvelteHTMLElements = 'a'> = ItemOwnProps &
	Omit<SvelteHTMLElements[As], keyof ItemOwnProps> & {
		/**
		 * The element drawn for the item, which should be a link or a button. An `a` without an `href` has `#`
		 * for it.
		 *
		 * @default 'a'
		 */
		as?: As;
		/** The link, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};
