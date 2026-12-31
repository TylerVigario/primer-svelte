// What a Breadcrumbs and the items inside it tell each other. Primer's Breadcrumbs reads and wraps its children
// itself instead, which a Svelte component can't.
import { createContext, type Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';
import { invariant } from '../internal/utils/invariant.js';

/** What the menu draws a crumb from. */
export interface Crumb {
	/** The element it draws. */
	readonly element: string;
	/** The attributes of that element, but for the ones there can be only one of. */
	readonly attributes: Omit<HTMLAnchorAttributes, 'children' | 'id'>;
	readonly children: Snippet | undefined;
}

export interface BreadcrumbsRow {
	/** Whether crumbs go in a menu as there is no room for them. */
	readonly hasMenu: boolean;
	/** Whether the menu has none. */
	readonly isPlain: boolean;
	/** Whether a crumb is in the menu, by its item, or by its first place until that is drawn. */
	isCollapsed: (item: Element | null | undefined, firstPlace: number) => boolean;
	/** The menu, for the crumb that it goes before. */
	menuBefore: (item: Element | null | undefined, firstPlace: number) => Snippet | undefined;
	/** Adds a crumb, until what it returns is called. */
	add: (item: Element, crumb: Crumb) => () => void;
}

interface BreadcrumbsContext {
	readonly row: BreadcrumbsRow;
	/** Gives a crumb its place among the others, as they are first drawn. */
	claimPlace: () => number;
}

const [get, set, has] = createContext<BreadcrumbsContext>();

/** The Breadcrumbs an item is in. */
export function getBreadcrumbsContext() {
	invariant(has(), 'Breadcrumbs.Item goes in a Breadcrumbs.');
	return get();
}

/** Tells the items inside this component which Breadcrumbs they are in. */
export const setBreadcrumbsContext = set;
