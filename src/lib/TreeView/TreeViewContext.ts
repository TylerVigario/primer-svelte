// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): RootContext, ItemContext and
// LoadingPlaceholderContext in packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.
//
// It departs from Primer in that:
// - an item tells the tree of itself, which Primer's hooks read from the page.
// - a subtree counts the items in it. Primer's asks whether it was given any children.
import { createContext } from 'svelte';
import { invariant } from '../internal/utils/invariant.js';

/** An item, for the tree and for what is in the item. */
export interface TreeItem {
	readonly element: HTMLElement | null;
	/** The item that it is inside of. */
	readonly parent: TreeItem | undefined;
	readonly level: number;
	readonly isExpanded: boolean;
	/** What it is called, as typing looks for it and as its loading is announced. */
	readonly name: string;
	readonly onSelect: ((event: MouseEvent | KeyboardEvent) => void) | undefined;
	/** What names its subtree: a label, or the ids of elements. */
	readonly label: string | undefined;
	readonly labelledBy: string;
	readonly leadingVisualId: string;
	readonly trailingVisualId: string;
	readonly subTreeId: string;
	/** Shows or hides what is in it, if it can have any. */
	setExpanded: (isExpanded: boolean) => void;
	setFocused: (isFocused: boolean) => void;
	/** Tells it that its subtree was given no items. */
	setEmpty: (isEmpty: boolean) => void;
	/** Runs its only secondary action, or shows them to choose from. Returns whether it has any. */
	runActions: () => boolean;
}

export interface Tree {
	/** Its items, by the elements that they are. */
	readonly items: WeakMap<Element, TreeItem>;
	/**
	 * Whether the items are expanded, by their ids. Those inside a collapsed one are off the page, and are
	 * as they were when they are back.
	 */
	readonly expanded: Map<string, boolean>;
	/** What names an item with secondary actions besides its text. */
	readonly shortcutText: string;
	announce: (message: string) => void;
}

export interface SubTree {
	/** Whether what is in it stands for items that are loading. */
	readonly isLoading?: boolean;
	/** Counts an item, and returns what takes it off again. */
	addItem?: () => () => void;
}

const [getTree, setTree, hasTree] = createContext<Tree>();
const [getItem, setItem, hasItem] = createContext<TreeItem>();
const [getSubTree, setSubTree, hasSubTree] = createContext<SubTree>();

export function getTreeContext() {
	invariant(hasTree(), 'A TreeView.Item must be in a TreeView');
	return getTree();
}
export const setTreeContext = setTree;

/** The item that a part of one is in. */
export function getItemContext() {
	invariant(hasItem(), 'The parts of a TreeView.Item must be in one');
	return getItem();
}
export const getParentItem = () => (hasItem() ? getItem() : undefined);
export const setItemContext = setItem;

export const getSubTreeContext = (): SubTree => (hasSubTree() ? getSubTree() : {});
export const setSubTreeContext = setSubTree;
