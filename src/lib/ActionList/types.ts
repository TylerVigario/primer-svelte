import type { Snippet } from 'svelte';
import type {
	AriaRole,
	ClassValue,
	HTMLAnchorAttributes,
	HTMLAttributes,
	HTMLButtonAttributes,
	HTMLLiAttributes,
	SvelteHTMLElements
} from 'svelte/elements';
import type { HeadingLevels, HeadingProps } from '../Heading/types.js';
import type { LinkElement } from '../Link/types.js';
import type { TooltipDirection } from '../Tooltip/types.js';

export type ActionListSelectionVariant = 'single' | 'radio' | 'multiple';

type ActionListOwnProps = {
	/** An `ActionList.Heading`, drawn before the list, which it names. */
	heading?: Snippet;
	children?: Snippet;
	/**
	 * `inset` children are offset vertically and horizontally from the list edges. `horizontal-inset`
	 * children are offset horizontally only, and `full` children are flush with the list edges.
	 *
	 * @default 'inset'
	 */
	variant?: 'inset' | 'horizontal-inset' | 'full';
	/** Whether multiple Items or a single Item can be selected. */
	selectionVariant?: ActionListSelectionVariant;
	/**
	 * Display a divider above each `Item` in this `List` when it does not follow a `Header` or `Divider`.
	 *
	 * @default false
	 */
	showDividers?: boolean;
	/**
	 * The ARIA role describing the function of `List` component. `listbox` or `menu` are common values.
	 * Its items take theirs from it.
	 */
	role?: AriaRole;
	/**
	 * Disables the focus zone for the list if applicable. Focus zone is enabled by default for `menu`,
	 * `menubar` and `listbox` roles.
	 *
	 * @default false
	 */
	disableFocusZone?: boolean;
};

/** An ActionList's props, with the attributes of the element it draws: a ul unless `as` names another. */
export type ActionListProps<As extends keyof SvelteHTMLElements = 'ul'> = ActionListOwnProps &
	Omit<SvelteHTMLElements[As], keyof ActionListOwnProps> & {
		/**
		 * The element drawn: a ul or an ol.
		 *
		 * @default 'ul'
		 */
		as?: As;
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/** The parts of an item, and what a LinkItem takes too. */
type ItemContentProps = {
	/** The item's text. */
	children?: Snippet;
	/** An `ActionList.LeadingVisual`, before the text. */
	leadingVisual?: Snippet;
	/** An `ActionList.Description`, beside the text or below it. */
	description?: Snippet;
	/** An `ActionList.TrailingVisual`, after the text. It is part of the item's name. */
	trailingVisual?: Snippet;
	/**
	 * An `ActionList.TrailingAction`, at the end of the item and apart from it. A list with the role of a
	 * menu or a listbox has no place for one.
	 */
	trailingAction?: Snippet;
	/**
	 * Indicate whether the item is active. There should never be more than one active item.
	 *
	 * @default false
	 */
	active?: boolean;
	/**
	 * Style variations associated with various `Item` types.
	 *
	 * - `"default"` - An action `Item`.
	 * - `"danger"` - A destructive action `Item`.
	 *
	 * @default 'default'
	 */
	variant?: 'default' | 'danger';
	/**
	 * The block size of the item. The `small` size also uses small body text.
	 *
	 * @default 'medium'
	 */
	size?: 'small' | 'medium' | 'large';
	/**
	 * Text describing why the item is inactive, such as when its usual functionality is unavailable due to
	 * a system error. In an `ActionList`, an alert icon replaces the leading visual (or the trailing visual
	 * when there is no leading visual) and shows this text in a tooltip. In menus and listboxes, the text
	 * appears below the item's title or description instead.
	 */
	inactiveText?: string;
};

type ItemOwnProps = ItemContentProps & {
	/**
	 * Called when the item is selected using either the mouse or keyboard. `event.preventDefault()` will
	 * keep a menu open. This is not called for disabled, inactive or loading items.
	 */
	onSelect?: (event: MouseEvent | KeyboardEvent) => void;
	/**
	 * Indicate whether the item is selected, in a list or group with a `selectionVariant`. The item doesn't
	 * change it by itself: do so in `onSelect`.
	 */
	selected?: boolean;
	/**
	 * Items that are disabled can not be clicked or selected. The keyboard still reaches them.
	 *
	 * @default false
	 */
	disabled?: boolean;
	/** The ARIA role describing the function of `Item` component. It has the one its list's role asks for. */
	role?: AriaRole;
	/** Whether the item is loading. */
	loading?: boolean;
};

/**
 * An ActionList.Item's props, with the attributes of an element, for the one that takes the focus: the li
 * in a menu or a listbox, and the button in it otherwise. Its class is the li's.
 */
export type ActionListItemProps = ItemOwnProps &
	Omit<HTMLLiAttributes, keyof ItemOwnProps> & {
		/** The element that takes the focus, bound with `bind:ref`. */
		ref?: HTMLElement | null;
	};

/** An ActionList.LinkItem's props, with the attributes of the link it draws. */
export type ActionListLinkItemProps<As extends keyof SvelteHTMLElements = 'a'> = ItemContentProps &
	Omit<SvelteHTMLElements[As], keyof ItemContentProps> & {
		/**
		 * The element drawn in the item, which should be a link.
		 *
		 * @default 'a'
		 */
		as?: As;
		/** The link, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/** What the two kinds of items are drawn from. */
export type ActionListItemBaseProps = ItemOwnProps &
	Omit<HTMLAttributes<HTMLElement>, keyof ItemOwnProps> & {
		/** The element of the link in it, for a LinkItem. */
		link?: string;
		/** The list of the items inside it, for a NavList's. */
		subItem?: Snippet;
		/** What a tooltip says of it, for a NavList's. */
		tooltipText?: string;
		ref?: HTMLElement | null;
	};

export type ActionListVisualProps = HTMLAttributes<HTMLSpanElement>;

export type ActionListDescriptionProps = {
	/**
	 * Secondary text style variations.
	 *
	 * - `"inline"` - Secondary text is positioned beside primary text.
	 * - `"block"` - Secondary text is positioned below primary text.
	 *
	 * @default 'inline'
	 */
	variant?: 'inline' | 'block';
	/** Class name applied to the description element. */
	class?: ClassValue;
	/** Inline styles applied to the description element. */
	style?: string;
	/**
	 * Whether the inline description should truncate the text on overflow. The item then shows the whole
	 * text in a tooltip.
	 *
	 * @default false
	 */
	truncate?: boolean;
	children?: Snippet;
};

export type ActionListDividerProps = Omit<HTMLLiAttributes, 'children'>;

export type ActionListGroupProps = Omit<HTMLLiAttributes, 'title'> & {
	/** An `ActionList.GroupHeading`, drawn before the group's items, which it names. */
	groupHeading?: Snippet;
	/**
	 * Whether multiple Items or a single Item can be selected in the Group. Overrides value on ActionList
	 * root, and `false` has none selected.
	 */
	selectionVariant?: ActionListSelectionVariant | false;
	/** The ARIA role of the list inside the group. In a menu or a listbox, it is a `group`. */
	role?: AriaRole;
};

export type ActionListGroupHeadingProps = HTMLAttributes<HTMLElement> & {
	/**
	 * The level of the heading. It is required for lists (enforced at runtime in development), and should
	 * not be set for `menu` or `listbox` roles, where group headings are presentational.
	 */
	as?: HeadingLevels;
	/**
	 * Style variations. Usage is discretionary.
	 *
	 * - `"filled"` - Superimposed on a background, offset from nearby content
	 * - `"subtle"` - Relatively less offset from nearby content
	 *
	 * @default 'subtle'
	 */
	variant?: 'filled' | 'subtle';
	/** Secondary text which provides additional information about a `Group`. */
	auxiliaryText?: string;
	/**
	 * Element that wraps the heading and its auxiliary text.
	 *
	 * @default 'div'
	 */
	headingWrapElement?: 'div' | 'li';
};

export type ActionListHeadingProps = Omit<HeadingProps, 'as' | 'variant'> & {
	/** The level of the heading. */
	as: HeadingLevels;
	/** The visual size of the heading, independent of its level. */
	size?: HeadingProps['variant'];
	/**
	 * Visually hides the heading while keeping it available to assistive technologies.
	 *
	 * @default false
	 */
	visuallyHidden?: boolean;
};

type TrailingActionOwnProps = {
	/** What the action shows, such as an Octicon. Without one, it shows its `label`. */
	icon?: Snippet;
	/** Accessible name for the action. It is also the visible text when `icon` is not set. */
	label: string;
	/** Class name applied to the element that wraps the action. */
	class?: ClassValue;
	/** Inline styles applied to the element that wraps the action. */
	style?: string;
	/**
	 * Direction of the tooltip that shows the `label` of an action with an `icon`.
	 *
	 * @default 'w'
	 */
	tooltipDirection?: TooltipDirection;
	/** The button or link drawn, bound with `bind:ref`. */
	ref?: HTMLButtonElement | HTMLAnchorElement | null;
};

type TrailingActionLeftOut = keyof TrailingActionOwnProps | 'children' | 'aria-label';

/**
 * One element's attributes, without those only the other has.
 *
 * Naming those too gives both the same keys. With keys that differ, TypeScript compares each of one's with
 * each of the other's for the component's type on Svelte 5.57, which are more than it takes.
 */
type AttributesOfOne<Attributes, Other> = Omit<Attributes, TrailingActionLeftOut> & {
	[Key in Exclude<keyof Other, keyof Attributes>]?: never;
};

/** An ActionList.TrailingAction's props, with the attributes of the button or link it draws. */
export type ActionListTrailingActionProps = TrailingActionOwnProps &
	(
		| (AttributesOfOne<HTMLButtonAttributes, HTMLAnchorAttributes> & {
				/**
				 * HTML element to render as.
				 *
				 * @default 'button'
				 */
				as?: 'button';
				href?: never;
				/**
				 * Whether the action is in a loading state, which shows a spinner in place of the icon.
				 * Only available when `as` is `'button'`.
				 *
				 * @default false
				 */
				loading?: boolean;
		  })
		| (AttributesOfOne<HTMLAnchorAttributes, HTMLButtonAttributes> & {
				as: 'a';
				/** URL for the action when it is rendered as a link with `as="a"`. */
				href: string;
				loading?: never;
		  })
	);
