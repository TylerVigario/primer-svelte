// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): MenuContext in
// packages/react/src/ActionMenu/ActionMenu.tsx, in github.com/primer/react.
//
// It departs from Primer in that it says which end of the menu the focus starts at. Primer's works that out
// from the last key or click on the anchor, also where it is the app that opens the menu later
// (primer/react issue 9378).
import { createContext } from 'svelte';
import { invariant } from '../internal/utils/invariant.js';

/** How a menu came to be closed. */
export type ActionMenuCloseGesture =
	'anchor-click' | 'click-outside' | 'escape' | 'tab' | 'item-select' | 'arrow-left' | 'close';

export interface ActionMenuContext {
	readonly isOpen: boolean;
	/** Whether it opens from an item of another menu. */
	readonly isSubmenu: boolean;
	/** The menu that has the item it opens from. */
	readonly parent: ActionMenuContext | undefined;
	/** Where an open submenu has the focus go, which is for the menus that close along with it too. */
	submenuReturnFocusRef: HTMLElement | null | undefined;
	readonly anchorId: string;
	/** The element that opens it, or that it is placed beside. */
	readonly anchor: HTMLElement | null | undefined;
	setAnchor: (anchor: HTMLElement | null) => void;
	/** Whether the focus starts at its last item, as the up arrow has it. */
	startsAtEnd: boolean;
	open: (event?: KeyboardEvent) => void;
	close: (gesture: ActionMenuCloseGesture) => void;
}

const [getMenu, setActionMenuContext, hasMenu] = createContext<ActionMenuContext>();

/** The menu this is in, if it is in one. */
export const getActionMenuContext = () => (hasMenu() ? getMenu() : undefined);
export { setActionMenuContext };

/** The menu that this part of one is in. */
export function menuOf(part: string): ActionMenuContext {
	const menu = getActionMenuContext();
	invariant(menu, `${part} goes in an ActionMenu.`);
	return menu!;
}
