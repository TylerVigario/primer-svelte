import UnderlineNavRoot from './UnderlineNav.svelte';
import UnderlineNavItem from './UnderlineNavItem.svelte';

/** Primer's UnderlineNav, with its part as `UnderlineNav.Item`, as Primer exports it. */
export const UnderlineNav: typeof UnderlineNavRoot & {
	/** A link to one of the views. */
	Item: typeof UnderlineNavItem;
} = Object.assign(UnderlineNavRoot, { Item: UnderlineNavItem });
