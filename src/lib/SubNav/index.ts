import SubNavImpl from './SubNav.svelte';
import SubNavLink from './SubNavLink.svelte';
import SubNavLinks from './SubNavLinks.svelte';

/** Primer's SubNav, with its parts as `SubNav.Links` and `SubNav.Link`, as Primer exports it. */
export const SubNav: typeof SubNavImpl & {
	Link: typeof SubNavLink;
	Links: typeof SubNavLinks;
} = Object.assign(SubNavImpl, { Link: SubNavLink, Links: SubNavLinks });
