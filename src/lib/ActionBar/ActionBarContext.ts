// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBarContext and ActionBarGroupContext in
// packages/react/src/ActionBar/ActionBar.tsx, in github.com/primer/react, as one. What its items say of
// themselves to be drawn in the menu is a snippet that draws them there.
import { createContext, type Snippet } from 'svelte';
import type { ButtonSize } from '../Button/types.js';
import { invariant } from '../internal/utils/invariant.js';

/** What an item of an ActionBar is in: the bar, or a group of it. */
export interface ActionBarContext {
	readonly size: ButtonSize;
	/** Adds an item, and what draws it in the menu, until what it returns is called. */
	add: (element: Element, inMenu: Snippet) => () => void;
	/** Whether there is no room for the item in the bar. */
	isOverflowing: (element: Element | null) => boolean;
	/** Focuses the button that opens the menu. */
	focusMoreButton: () => void;
}

const [get, set, has] = createContext<ActionBarContext>();

/** The ActionBar an item is in. */
export function barOf(name: string) {
	invariant(has(), `${name} goes in an ActionBar.`);
	return get();
}

/** Tells the items inside this component which ActionBar they are in. */
export const setActionBarContext = set;
