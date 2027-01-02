import type { Snippet } from 'svelte';
import type { ActionListItemProps } from '../ActionList/types.js';
import type { OverlayProps } from '../Overlay/types.js';
import type { TextInputProps } from '../TextInput/types.js';

export type AutocompleteProps = {
	/** The input's id, from which its menu has its own. */
	id?: string;
	/** An `Autocomplete.Input`, and an `Autocomplete.Overlay` with an `Autocomplete.Menu`. */
	children?: Snippet;
};

/** An Autocomplete.Input's props, which are a TextInput's. */
export type AutocompleteInputProps = TextInputProps;

/**
 * An Autocomplete.Overlay's props, which are an Overlay's. It closes by itself, and then calls `onEscape`
 * or `onClickOutside`.
 */
export type AutocompleteOverlayProps = {
	/**
	 * The element that the position of the menu is based on. By default, the menu is positioned based on
	 * the text input.
	 */
	menuAnchorRef?: HTMLElement | null;
} & Partial<Omit<OverlayProps, 'as' | 'children' | 'returnFocusRef' | 'initialFocusRef'>> & {
		/** An `Autocomplete.Menu`. */
		children?: Snippet;
	};

/**
 * Something to choose in an Autocomplete.Menu. It can have fields of the app's own too, which the snippets
 * that draw it are given.
 */
export type AutocompleteMenuItem = {
	/** Tells it from the other items. */
	id: string;
	/** What it is found by, and what it puts in the input. */
	text: string;
} & Pick<ActionListItemProps, 'disabled' | 'inactiveText' | 'loading' | 'size' | 'variant'>;

/** What makes an item of what was typed. */
export type AutocompleteNewItem = AutocompleteMenuItem & {
	/** Called with the item once it is chosen, to add it. */
	handleAddItem: (item: AutocompleteMenuItem) => void;
};

/** An Autocomplete.Menu's props. */
export type AutocompleteMenuProps<Item extends AutocompleteMenuItem = AutocompleteMenuItem> = {
	/** The ID of the element that labels the menu. */
	'aria-labelledby': string;
	/** What there is to choose from. */
	items: readonly Item[];
	/** The ids of the items that are chosen, which can be bound with `bind:selectedItemIds`. */
	selectedItemIds?: readonly string[];
	/**
	 * Called with the items that are chosen, after one was chosen or taken back. An id in
	 * `selectedItemIds` that none of the `items` has is left out.
	 */
	onSelectedChange?: (items: Item[]) => void;
	/**
	 * Whether there can be one item selected from the menu or multiple items selected from the menu. A
	 * single one puts its text in the input.
	 *
	 * @default 'single'
	 */
	selectionVariant?: 'single' | 'multiple';
	/** What is in an item, in place of its `text`. */
	children?: Snippet<[item: Item]>;
	/** What is before an item's text, such as an Octicon. */
	leadingVisual?: Snippet<[item: Item]>;
	/** What is after an item's text. It is part of the item's name. */
	trailingVisual?: Snippet<[item: Item]>;
	/** An `ActionList.Description`, beside an item's text or below it. */
	description?: Snippet<[item: Item]>;
	/**
	 * A menu item that is used to allow users make a selection that is not available in the `items`. It is
	 * the last one in the menu.
	 */
	addNewItem?: AutocompleteNewItem;
	/**
	 * Whether an item is shown. By default, those are whose `text` starts with what was typed, in capitals
	 * or not.
	 */
	filterFn?: (item: Item, index: number) => boolean;
	/**
	 * Sorts the items by their ids for the next time the menu opens. By default, the chosen ones come
	 * first.
	 */
	sortOnCloseFn?: (itemIdA: string, itemIdB: string) => number;
	/**
	 * What the menu says when it has nothing to choose from. Pass `false` or `null` for nothing.
	 *
	 * @default 'No selectable options'
	 */
	emptyStateText?: Snippet | string | false | null;
	/** Whether the items are being loaded. */
	loading?: boolean;
	/** Called when the menu opens or closes. */
	onOpenChange?: (open: boolean) => void;
	/**
	 * The element that scrolls to an item the arrow keys go to, where the menu isn't in an
	 * `Autocomplete.Overlay`.
	 */
	customScrollContainerRef?: HTMLElement | null;
};
