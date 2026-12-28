// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionListContainerContext.tsx,
// GroupContext.ts and the contexts in shared.ts, in packages/react/src/ActionList, in
// github.com/primer/react.
//
// It leaves out showDividers, which nothing reads, and what NavList has for the items in its items,
// which isn't ported.
//
// It departs from Primer in that:
// - a part tells its list, group or item of an id of its own. Primer's list and group read it from the
//   part's props, which a Svelte component can't, and Primer's item doesn't.
// - an item tells its list whether it has a description, and a trailing action tells its item that it
//   loads. Primer's list looks for its items' attributes as it is drawn, so it misses an item that
//   changes by itself.
import { createContext, type Snippet } from 'svelte';
import type { AriaRole } from 'svelte/elements';
import type { ActionListGroupProps, ActionListProps, ActionListSelectionVariant } from './types.js';

/** What a component that has an ActionList inside it, such as a menu, tells the list and its items. */
export interface ActionListContainerContext {
	readonly container?: 'ActionMenu' | 'FilteredActionList' | 'NavList' | 'SelectPanel';
	readonly listRole?: AriaRole;
	readonly selectionVariant?: ActionListSelectionVariant;
	readonly selectionAttribute?: 'aria-selected' | 'aria-checked';
	readonly listLabelledBy?: string;
	/** Called after an item's `onSelect`, unless that prevents the event's default. */
	readonly afterSelect?: (event: MouseEvent | KeyboardEvent) => void;
	readonly enableFocusZone?: boolean;
	/** What an item has at its end when it is given no visual of its own there. */
	readonly defaultTrailingVisual?: Snippet;
}

export interface ListContext {
	readonly variant: ActionListProps['variant'];
	readonly selectionVariant: ActionListSelectionVariant | undefined;
	readonly role: AriaRole | undefined;
	readonly headingId: string;
	setOwnHeadingId: (id: string | undefined) => void;
	/** Tells the list of an item, and whether it has a description. Returns what takes it back. */
	countItem: (hasDescription: boolean) => () => void;
}

export interface GroupContext {
	readonly selectionVariant: ActionListGroupProps['selectionVariant'];
	readonly headingId: string;
	setOwnHeadingId: (id: string | undefined) => void;
}

export interface ItemContext {
	readonly descriptionId: string;
	readonly trailingVisualId: string;
	setOwnTrailingVisualId: (id: string | undefined) => void;
	/** Whether the item shows, in a tooltip, a description that is cut short. */
	readonly hasTooltip: boolean;
	/** Tells the item the whole text of a description that is cut short, or that none is. */
	setCutText: (text: string | undefined) => void;
	setActionLoading: (loading: boolean) => void;
}

const [getContainer, setContainer, hasContainer] = createContext<ActionListContainerContext>();
const [getList, setList, hasList] = createContext<ListContext>();
const [getGroup, setGroup, hasGroup] = createContext<GroupContext>();
const [getItem, setItem, hasItem] = createContext<ItemContext>();

// As in Primer, a part outside what it belongs in is drawn all the same.
export const getActionListContainerContext = (): ActionListContainerContext =>
	hasContainer() ? getContainer() : {};
export const getListContext = (): Partial<ListContext> => (hasList() ? getList() : {});
export const getGroupContext = (): Partial<GroupContext> => (hasGroup() ? getGroup() : {});
export const getItemContext = (): Partial<ItemContext> => (hasItem() ? getItem() : {});

export const setActionListContainerContext = setContainer;
export const setListContext = setList;
export const setGroupContext = setGroup;
export const setItemContext = setItem;

/** How the items here are selected, if they are: as their group says, or else as their list does. */
export function selectionVariantOf(list: Partial<ListContext>, group: Partial<GroupContext>) {
	return (group.selectionVariant ?? list.selectionVariant) || undefined;
}

/** Whether a list's role is a list's, which a ul has without one. */
export const isPlainList = (role: AriaRole | undefined) => !role || role === 'list';

/** The id a part is named by: its own once it tells of one, and until then the one it is given. */
export function createPartId(given: () => string) {
	let own = $state<string>();
	return {
		get current() {
			return own ?? given();
		},
		setOwn: (id: string | undefined) => {
			own = id;
		}
	};
}

/** Tells what names a part by its id of the part's own, once it is in the browser. */
export function tellOwnId(
	id: () => string | null | undefined,
	setOwnId: ((id: string | undefined) => void) | undefined
) {
	$effect.pre(() => {
		const own = id();
		if (!own || !setOwnId) return;
		setOwnId(own);
		return () => setOwnId(undefined);
	});
}
