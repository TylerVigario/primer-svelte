import ActionListDescription from '../ActionList/ActionListDescription.svelte';
import ActionListDivider from '../ActionList/ActionListDivider.svelte';
import ActionListLeadingVisual from '../ActionList/ActionListLeadingVisual.svelte';
import ActionListTrailingAction from '../ActionList/ActionListTrailingAction.svelte';
import ActionListTrailingVisual from '../ActionList/ActionListTrailingVisual.svelte';
import NavListRoot from './NavList.svelte';
import NavListGroup from './NavListGroup.svelte';
import NavListGroupExpand from './NavListGroupExpand.svelte';
import NavListGroupHeading from './NavListGroupHeading.svelte';
import NavListHeading from './NavListHeading.svelte';
import NavListItem from './NavListItem.svelte';
import NavListSubNav from './NavListSubNav.svelte';

/** Primer's NavList, with its parts as `NavList.Item` and so on, as Primer exports it. */
export const NavList: typeof NavListRoot & {
	/** Secondary text about an item. */
	Description: typeof ActionListDescription;
	/** The heading of the list, which names the navigation. */
	Heading: typeof NavListHeading;
	/** A link, or a button that shows and hides the items inside it. */
	Item: typeof NavListItem;
	/** The items inside an item. */
	SubNav: typeof NavListSubNav;
	/** An icon, or something like it, before an item's text. */
	LeadingVisual: typeof ActionListLeadingVisual;
	/** An icon, a count or something like it, after an item's text. */
	TrailingVisual: typeof ActionListTrailingVisual;
	/** A second thing to do with an item, at its end. */
	TrailingAction: typeof ActionListTrailingAction;
	/** Visually separates items or groups. */
	Divider: typeof ActionListDivider;
	/** A related set of items. */
	Group: typeof NavListGroup;
	/** Items of a group that are shown at the press of a button. */
	GroupExpand: typeof NavListGroupExpand;
	/** The heading of a group, for one that is more than text. */
	GroupHeading: typeof NavListGroupHeading;
} = Object.assign(NavListRoot, {
	Description: ActionListDescription,
	Heading: NavListHeading,
	Item: NavListItem,
	SubNav: NavListSubNav,
	LeadingVisual: ActionListLeadingVisual,
	TrailingVisual: ActionListTrailingVisual,
	TrailingAction: ActionListTrailingAction,
	Divider: ActionListDivider,
	Group: NavListGroup,
	GroupExpand: NavListGroupExpand,
	GroupHeading: NavListGroupHeading
});
