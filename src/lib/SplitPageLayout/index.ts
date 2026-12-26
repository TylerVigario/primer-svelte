import SplitPageLayoutImpl from './SplitPageLayout.svelte';
import SplitPageLayoutContent from './SplitPageLayoutContent.svelte';
import SplitPageLayoutFooter from './SplitPageLayoutFooter.svelte';
import SplitPageLayoutHeader from './SplitPageLayoutHeader.svelte';
import SplitPageLayoutPane from './SplitPageLayoutPane.svelte';
import SplitPageLayoutSidebar from './SplitPageLayoutSidebar.svelte';

/**
 * Primer's SplitPageLayout, with its parts as `SplitPageLayout.Header`, `SplitPageLayout.Content`,
 * `SplitPageLayout.Pane`, `SplitPageLayout.Sidebar` and `SplitPageLayout.Footer`, as Primer exports
 * it.
 */
export const SplitPageLayout: typeof SplitPageLayoutImpl & {
	Header: typeof SplitPageLayoutHeader;
	Content: typeof SplitPageLayoutContent;
	Pane: typeof SplitPageLayoutPane;
	Sidebar: typeof SplitPageLayoutSidebar;
	Footer: typeof SplitPageLayoutFooter;
} = Object.assign(SplitPageLayoutImpl, {
	Header: SplitPageLayoutHeader,
	Content: SplitPageLayoutContent,
	Pane: SplitPageLayoutPane,
	Sidebar: SplitPageLayoutSidebar,
	Footer: SplitPageLayoutFooter
});
