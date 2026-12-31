// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/UnderlineNav/UnderlineNavContext.tsx
// and UnderlineNavItemsRegistry.ts, in github.com/primer/react. The items go in the one context too.
import { createContext, type Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';
import type { ClippedItems } from '../internal/hooks/useClippedItems.svelte.js';
import { invariant } from '../internal/utils/invariant.js';

/** What the menu draws an item from that there is no room for. */
export interface UnderlineNavEntry {
	/** The element it draws. */
	readonly element: string;
	/** The attributes of that element, but for the ones there can be only one of. */
	readonly attributes: Omit<HTMLAnchorAttributes, 'children' | 'class' | 'id'>;
	readonly children: Snippet | undefined;
	readonly counter: number | string | null | undefined;
	readonly isCurrent: boolean;
}

export interface UnderlineNavContext {
	readonly loadingCounters: boolean;
	readonly items: ClippedItems<UnderlineNavEntry>;
}

const [get, set, has] = createContext<UnderlineNavContext>();

/** The UnderlineNav an item is in. */
export function getUnderlineNavContext() {
	invariant(has(), 'UnderlineNav.Item goes in an UnderlineNav.');
	return get();
}

/** Tells the items inside this component which UnderlineNav they are in. */
export const setUnderlineNavContext = set;
