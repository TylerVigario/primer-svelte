import BreadcrumbsRoot from './Breadcrumbs.svelte';
import BreadcrumbsItem from './BreadcrumbsItem.svelte';

/** Primer's Breadcrumbs, with its part as `Breadcrumbs.Item`, as Primer exports it. */
export const Breadcrumbs: typeof BreadcrumbsRoot & {
	/** A link to one of the pages. */
	Item: typeof BreadcrumbsItem;
} = Object.assign(BreadcrumbsRoot, { Item: BreadcrumbsItem });
