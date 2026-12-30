// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): NavListHeadingLevelContext, SubNavContext
// and ItemWithSubNavContext in packages/react/src/NavList/NavList.tsx, in github.com/primer/react.
//
// It departs from Primer in that:
// - the heading tells the list its level and an id of its own, which Primer's list reads from the
//   heading's props.
// - an item that is the current one tells the items it is inside of. Primer's look for it among their
//   children, or on the page.
import { createContext } from 'svelte';
import type { NavListHeadingLevels } from './types.js';

export interface NavListContext {
	/** The level of its heading, if it has one. */
	readonly headingLevel: number | undefined;
	readonly headingId: string;
	setOwnHeadingId: (id: string | undefined) => void;
	setHeading: (as: NavListHeadingLevels | undefined) => void;
}

/** An item that has items inside it. */
export interface SectionContext {
	/** How many items the ones here are inside of. */
	readonly depth: number;
	readonly buttonId: string;
	readonly subNavId: string;
	/** Tells it that the current item is inside it. Returns what takes it back. */
	countCurrent: () => () => void;
}

const [getNavList, setNavList, hasNavList] = createContext<NavListContext>();
const [getSection, setSection, hasSection] = createContext<SectionContext>();

export const getNavListContext = (): Partial<NavListContext> => (hasNavList() ? getNavList() : {});
export const setNavListContext = setNavList;

export const getSectionContext = (): Partial<SectionContext> => (hasSection() ? getSection() : {});
export const setSectionContext = setSection;

/** The heading of a group here: one level below the list's, and no deeper than an h4. */
export const groupHeadingLevel = ({ headingLevel }: Partial<NavListContext>) =>
	headingLevel === 2 || headingLevel === undefined ? 'h3' : 'h4';
