import PageLayoutImpl from './PageLayout.svelte';
import PageLayoutContent from './PageLayoutContent.svelte';
import PageLayoutFooter from './PageLayoutFooter.svelte';
import PageLayoutHeader from './PageLayoutHeader.svelte';
import PageLayoutPane from './PageLayoutPane.svelte';
import PageLayoutSidebar from './PageLayoutSidebar.svelte';

/**
 * Primer's PageLayout, with its parts as `PageLayout.Header`, `PageLayout.Content`,
 * `PageLayout.Pane`, `PageLayout.Sidebar` and `PageLayout.Footer`, as Primer exports it.
 */
export const PageLayout: typeof PageLayoutImpl & {
	Header: typeof PageLayoutHeader;
	Content: typeof PageLayoutContent;
	Pane: typeof PageLayoutPane;
	Sidebar: typeof PageLayoutSidebar;
	Footer: typeof PageLayoutFooter;
} = Object.assign(PageLayoutImpl, {
	Header: PageLayoutHeader,
	Content: PageLayoutContent,
	Pane: PageLayoutPane,
	Sidebar: PageLayoutSidebar,
	Footer: PageLayoutFooter
});
