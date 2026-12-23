import PageHeaderRoot from './PageHeader.svelte';
import PageHeaderActions from './PageHeaderActions.svelte';
import PageHeaderBreadcrumbs from './PageHeaderBreadcrumbs.svelte';
import PageHeaderContextArea from './PageHeaderContextArea.svelte';
import PageHeaderContextAreaActions from './PageHeaderContextAreaActions.svelte';
import PageHeaderContextBar from './PageHeaderContextBar.svelte';
import PageHeaderDescription from './PageHeaderDescription.svelte';
import PageHeaderLeadingAction from './PageHeaderLeadingAction.svelte';
import PageHeaderLeadingVisual from './PageHeaderLeadingVisual.svelte';
import PageHeaderNavigation from './PageHeaderNavigation.svelte';
import PageHeaderParentLink from './PageHeaderParentLink.svelte';
import PageHeaderTitle from './PageHeaderTitle.svelte';
import PageHeaderTitleArea from './PageHeaderTitleArea.svelte';
import PageHeaderTrailingAction from './PageHeaderTrailingAction.svelte';
import PageHeaderTrailingVisual from './PageHeaderTrailingVisual.svelte';

/** Primer's PageHeader, with its parts as `PageHeader.TitleArea` and so on, as Primer exports it. */
export const PageHeader: typeof PageHeaderRoot & {
	ContextArea: typeof PageHeaderContextArea;
	ParentLink: typeof PageHeaderParentLink;
	ContextBar: typeof PageHeaderContextBar;
	TitleArea: typeof PageHeaderTitleArea;
	ContextAreaActions: typeof PageHeaderContextAreaActions;
	LeadingAction: typeof PageHeaderLeadingAction;
	Breadcrumbs: typeof PageHeaderBreadcrumbs;
	LeadingVisual: typeof PageHeaderLeadingVisual;
	Title: typeof PageHeaderTitle;
	TrailingVisual: typeof PageHeaderTrailingVisual;
	TrailingAction: typeof PageHeaderTrailingAction;
	Actions: typeof PageHeaderActions;
	Description: typeof PageHeaderDescription;
	Navigation: typeof PageHeaderNavigation;
} = Object.assign(PageHeaderRoot, {
	ContextArea: PageHeaderContextArea,
	ParentLink: PageHeaderParentLink,
	ContextBar: PageHeaderContextBar,
	TitleArea: PageHeaderTitleArea,
	ContextAreaActions: PageHeaderContextAreaActions,
	LeadingAction: PageHeaderLeadingAction,
	Breadcrumbs: PageHeaderBreadcrumbs,
	LeadingVisual: PageHeaderLeadingVisual,
	Title: PageHeaderTitle,
	TrailingVisual: PageHeaderTrailingVisual,
	TrailingAction: PageHeaderTrailingAction,
	Actions: PageHeaderActions,
	Description: PageHeaderDescription,
	Navigation: PageHeaderNavigation
});
