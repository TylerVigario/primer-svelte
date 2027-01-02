import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';
import type { ButtonProps, ButtonSize, IconButtonName, IconButtonProps } from '../Button/types.js';

type ActionBarName =
	| {
			/** When provided, a label is added to the action bar. */
			'aria-label': string;
			'aria-labelledby'?: undefined;
	  }
	| {
			'aria-label'?: undefined;
			/** When provided, uses the element with that id as the accessible name for the ActionBar. */
			'aria-labelledby': string;
	  };

/** An ActionBar's props, with the attributes of the div around its toolbar. */
export type ActionBarProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'aria-label' | 'aria-labelledby' | 'role'
> &
	ActionBarName & {
		/** The bar's buttons: `ActionBar.IconButton`s, and so on. */
		children?: Snippet;
		/**
		 * Size of the action bar, and of the buttons in it that have none of their own: small (28px), medium
		 * (32px) or large (40px).
		 *
		 * @default 'medium'
		 */
		size?: ButtonSize;
		/**
		 * Allows ActionBar to be flush with the container.
		 *
		 * @default false
		 */
		flush?: boolean;
		/**
		 * Horizontal gap scale between items, as a Stack's.
		 *
		 * @default 'condensed'
		 */
		gap?: 'none' | 'condensed';
		/** The div around the toolbar, bound with `bind:ref`. */
		ref?: HTMLDivElement | null;
	};

interface ActionBarItemProps {
	/**
	 * Provides a disabled state for the button. The button will remain focusable, and have `aria-disabled`
	 * applied. A click does nothing then: it submits no form, and follows no link.
	 */
	disabled?: boolean | null;
	/**
	 * Size of the button.
	 *
	 * @default the bar's
	 */
	size?: ButtonSize;
}

/**
 * An ActionBar.IconButton's props, which are those of an IconButton but for its variant. In the menu, it has
 * its icon and its `aria-label`, or the text of the element that its `aria-labelledby` names.
 */
export type ActionBarIconButtonProps<As extends keyof SvelteHTMLElements = 'button'> = Omit<
	IconButtonProps<As>,
	keyof ActionBarItemProps | 'variant' | 'aria-label' | 'aria-labelledby' | 'ref'
> &
	IconButtonName &
	ActionBarItemProps & {
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/**
 * An ActionBar.Button's props, which are those of a Button but for its variant. In the menu, it has its leading
 * visual and its text, and not its count or what comes after its text.
 */
export type ActionBarButtonProps<As extends keyof SvelteHTMLElements = 'button'> = Omit<
	ButtonProps<As>,
	keyof ActionBarItemProps | 'variant' | 'ref'
> &
	ActionBarItemProps & {
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/** An ActionBar.Group's props, with the attributes of the div it draws. */
export type ActionBarGroupProps = HTMLAttributes<HTMLDivElement> & {
	/** The buttons of the group, which go into the menu together. */
	children?: Snippet;
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

/** An ActionBar.Menu's props, which are those of an IconButton but for its name, with what its menu has. */
export type ActionBarMenuProps = Omit<
	IconButtonProps,
	'aria-label' | 'aria-labelledby' | 'children'
> & {
	/** Accessible label for the menu button. In the bar's menu it is the text of the item in its place. */
	'aria-label': string;
	/**
	 * The `ActionList.Item`s of the menu, and what else an `ActionList` takes. They are drawn in the menu of this
	 * button, and in a submenu of the bar's while there is no room for the button.
	 */
	children?: Snippet;
	/**
	 * The icon shown in the bar's menu, in place of the button's. With `"none"`, no icon is shown there.
	 *
	 * @default the `icon`
	 */
	overflowIcon?: Snippet | 'none';
	/** The element to return focus to when the menu is closed, in place of the button. */
	returnFocusRef?: HTMLElement | null;
};
