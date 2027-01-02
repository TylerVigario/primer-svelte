import type { Snippet } from 'svelte';
import type { ClassValue, HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type TreeViewProps = Omit<HTMLAttributes<HTMLUListElement>, 'role'> & {
	/**
	 * Prevents the tree from indenting items. This should only be used when the tree is used to display a flat
	 * list of items.
	 */
	flat?: boolean;
	/**
	 * Whether to truncate node text.
	 *
	 * @default true
	 */
	truncate?: boolean;
	/** The list drawn, bound with `bind:ref`. */
	ref?: HTMLUListElement | null;
};

/** A button at the end of an item, which the keyboard reaches with Ctrl+Shift+U on the item. */
export type TreeViewSecondaryAction = {
	/** Names the button, by what it does. */
	label: string;
	/** Called as the button is pressed, or chosen from the list of them that the keyboard opens. */
	onclick: () => void;
	/** What is on the button, such as an Octicon. */
	icon: Snippet;
	/** A number to show beside the icon. */
	count?: number | string;
	/** Classes to add to the button's own. */
	class?: ClassValue;
};

type TreeViewItemOwnProps = {
	/** A unique identifier for the item. The tree remembers by it whether the item is expanded. */
	id: string;
	/** The text of the item. */
	children?: Snippet;
	/**
	 * The size of this item's contents. Passing this will set `content-visibility: auto` on the content
	 * container, delaying rendering until the item is in the viewport.
	 */
	containIntrinsicSize?: string;
	/**
	 * Indicates whether the item is the current item. No more than one item should be current at once. It
	 * starts expanded. The items it is inside of don't: expand them with `defaultExpanded`.
	 *
	 * @default false
	 */
	current?: boolean;
	/** The expanded state of the item when it is initially rendered. */
	defaultExpanded?: boolean;
	/**
	 * Whether the item is expanded. It can be bound, with `bind:expanded`. With null, the item has nothing to
	 * expand.
	 */
	expanded?: boolean | null;
	/** Called as the item is expanded or collapsed, with which of them it is. */
	onExpandedChange?: (expanded: boolean) => void;
	/**
	 * Called when the item is clicked or activated with `Enter` or `Space`. When provided, it replaces the
	 * default behavior of toggling the item's expanded state.
	 */
	onSelect?: (event: MouseEvent | KeyboardEvent) => void;
	/** Buttons at the item's end, for what else can be done with it. */
	secondaryActions?: TreeViewSecondaryAction[];
	/** A `TreeView.LeadingAction`, before the chevron. */
	leadingAction?: Snippet;
	/** A `TreeView.LeadingVisual`, before the text. */
	leadingVisual?: Snippet;
	/** A `TreeView.TrailingVisual`, after the text. */
	trailingVisual?: Snippet;
	/** A `TreeView.SubTree` with the items inside this one. */
	subTree?: Snippet;
};

/** An item's props, with the attributes of the element it draws: an li unless `as` names another. */
export type TreeViewItemProps<As extends keyof SvelteHTMLElements = 'li'> = Omit<
	SvelteHTMLElements[As],
	| keyof TreeViewItemOwnProps
	| 'aria-current'
	| 'aria-expanded'
	| 'aria-level'
	| 'aria-owns'
	| 'aria-selected'
	| 'as'
	| 'ref'
	| 'role'
	| 'tabindex'
> &
	TreeViewItemOwnProps & {
		/**
		 * The element that is the item, most often an `a`. One other than an li is drawn inside an li, with the
		 * items inside it beside it.
		 *
		 * @default 'li'
		 */
		as?: As;
		/** The item drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/**
 * `initial`: the items are neither loaded nor loading. `loading`: they are on their way, and something that
 * says so is in their place. `done`: they are loaded. `error`: they couldn't be loaded.
 */
export type TreeViewSubTreeState = 'initial' | 'loading' | 'done' | 'error';

export type TreeViewSubTreeProps = {
	/** The items. Without any, it says that there are none. */
	children?: Snippet;
	/**
	 * Specify a state if items in the subtree are loaded asynchronously. Screen readers say when they are
	 * loading and when they are loaded.
	 */
	state?: TreeViewSubTreeState;
	/** The number of items expected to be in the subtree, of which so many are outlined while they load. */
	count?: number;
	/** Names the subtree, in place of the item that it is in. */
	'aria-label'?: string;
};

/** What a visual's or an action's children are told of the item they are in. */
export type TreeViewItemState = { isExpanded: boolean };

export type TreeViewVisualProps = {
	/** What is shown, which is told whether the item is expanded. */
	children: Snippet<[TreeViewItemState]>;
	/** Describes what the visual indicates or represents. Not needed for decorative visuals. */
	label?: string;
};

export type TreeViewLeadingActionProps = {
	/** What is shown, which is told whether the item is expanded. */
	children: Snippet<[TreeViewItemState]>;
};

export type TreeViewErrorDialogProps = {
	/** The content of the dialog. This is usually a message explaining the error. */
	children: Snippet;
	/**
	 * The title of the dialog. This is usually a short description of the error.
	 *
	 * @default 'Error'
	 */
	title?: string;
	/** Called when the user clicks the retry button. */
	onRetry?: () => void;
	/** Called when the dialog is dismissed, which collapses the item. */
	onDismiss?: () => void;
};
