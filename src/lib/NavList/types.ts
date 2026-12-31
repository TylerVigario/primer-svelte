import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type {
	ActionListGroupHeadingProps,
	ActionListGroupProps,
	ActionListItemProps,
	ActionListLinkItemProps,
	ActionListTrailingActionProps
} from '../ActionList/types.js';
import type { HeadingProps } from '../Heading/types.js';
import type { Icon } from '../octicons/types.js';

export type NavListProps = HTMLAttributes<HTMLElement> & {
	/** `NavList.Item`, `NavList.Group` and `NavList.Divider` elements. */
	children?: Snippet;
	/** A `NavList.Heading`, drawn before the items. It names the navigation, unless a label does. */
	heading?: Snippet;
	/** The nav, bound with `bind:ref`. */
	ref?: HTMLElement | null;
};

export type NavListHeadingLevels = 'h2' | 'h3';

export type NavListHeadingProps = Omit<HeadingProps, 'as' | 'variant' | 'ref'> & {
	/**
	 * Semantic heading level for the NavList. Also sets the default level for child group headings, which
	 * render one level deeper (h3 under an h2, h4 under an h3). Constrained to h2/h3 so the hierarchy stays
	 * shallow.
	 *
	 * @default 'h2'
	 */
	as?: NavListHeadingLevels;
	/**
	 * Visually hide the heading while keeping it available to assistive technology and as the accessible
	 * name for the `nav` landmark.
	 *
	 * @default false
	 */
	visuallyHidden?: boolean;
};

type ItemOwnProps = {
	/** The item's text. */
	children?: Snippet;
	/**
	 * A `NavList.SubNav`, which makes the item a button that shows and hides it. The item then has no use
	 * for `as`, `href`, `aria-current` and `trailingAction`.
	 */
	subNav?: Snippet;
	/**
	 * Whether the item's `NavList.SubNav` is open. With `bind:open` it follows the clicks that open and
	 * close it, and it opens as the current item comes to be in it. While it is undefined, the item starts
	 * open where the current item is in it, or where `defaultOpen` says so.
	 */
	open?: boolean;
	/** The open state of the item when it is initially rendered if the item has a `NavList.SubNav`. */
	defaultOpen?: boolean;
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
	/** Text to explain why this item is currently inactive and cannot be activated. */
	inactiveText?: string;
	/** Text shown in a tooltip when the item is hovered or focused. */
	tooltipText?: string;
};

export type NavListItemProps<As extends keyof SvelteHTMLElements = 'a'> = ItemOwnProps &
	Omit<ActionListLinkItemProps<As>, keyof ItemOwnProps | 'ref'> & {
		/** The link, or the button of an item with a `NavList.SubNav`, bound with `bind:ref`. */
		ref?: HTMLElement | null;
	};

export type NavListSubNavProps = {
	/** The nested `NavList.Item` elements. */
	children?: Snippet;
	/** The list, bound with `bind:ref`. */
	ref?: HTMLUListElement | null;
};

export type NavListGroupProps = Omit<ActionListGroupProps, 'selectionVariant'> & {
	/** A related set of `NavList.Item` elements. */
	children?: Snippet;
	/** The text that gets rendered as the group's heading. A `groupHeading` takes its place. */
	title?: string;
	/** A `NavList.GroupHeading`, for a heading that is more than text, such as a link. */
	groupHeading?: Snippet;
	/**
	 * Whether to hide the divider that is rendered before the group.
	 *
	 * @default false
	 */
	hideDivider?: boolean;
};

export type NavListGroupHeadingProps = ActionListGroupHeadingProps;

/** An item of a `NavList.GroupExpand`. */
export type NavListGroupItem = {
	text: string;
	leadingVisual?: Icon;
	/** An icon, or text such as a count. */
	trailingVisual?: Icon | string;
	trailingAction?: Omit<ActionListTrailingActionProps, 'icon' | 'ref'> & { icon?: Icon };
} & Omit<
	NavListItemProps,
	| 'children'
	| 'description'
	| 'leadingVisual'
	| 'trailingVisual'
	| 'trailingAction'
	| 'subNav'
	| 'open'
	| 'defaultOpen'
	| 'ref'
>;

export type NavListGroupExpandProps = Omit<ActionListItemProps, 'children' | 'onSelect'> & {
	/**
	 * Text of the button that shows more items. It is also the button's accessible name.
	 *
	 * @default 'Show more'
	 */
	label?: string;
	/**
	 * The total number of pages, used to calculate the number of items to show at a given time. When `0`,
	 * all items are shown on the first click.
	 *
	 * @default 0
	 */
	pages?: number;
	/** The items to render in the group. */
	items: NavListGroupItem[];
	/** Draws each item, which is otherwise a `NavList.Item`. */
	renderItem?: Snippet<[item: NavListGroupItem]>;
};
