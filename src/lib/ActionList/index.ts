import ActionListRoot from './ActionList.svelte';
import ActionListDescription from './ActionListDescription.svelte';
import ActionListDivider from './ActionListDivider.svelte';
import ActionListGroup from './ActionListGroup.svelte';
import ActionListGroupHeading from './ActionListGroupHeading.svelte';
import ActionListHeading from './ActionListHeading.svelte';
import ActionListItem from './ActionListItem.svelte';
import ActionListLeadingVisual from './ActionListLeadingVisual.svelte';
import ActionListLinkItem from './ActionListLinkItem.svelte';
import ActionListTrailingAction from './ActionListTrailingAction.svelte';
import ActionListTrailingVisual from './ActionListTrailingVisual.svelte';

/** Primer's ActionList, with its parts as `ActionList.Item` and so on, as Primer exports it. */
export const ActionList: typeof ActionListRoot & {
	/** Collects related `Items` in an `ActionList`. */
	Group: typeof ActionListGroup;
	/** An actionable or selectable `Item` */
	Item: typeof ActionListItem;
	/** A `Item` that renders a full-size anchor inside ListItem */
	LinkItem: typeof ActionListLinkItem;
	/** Visually separates `Item`s or `Group`s in an `ActionList`. */
	Divider: typeof ActionListDivider;
	/** Secondary text which provides additional information about an `Item`. */
	Description: typeof ActionListDescription;
	/** Icon (or similar) positioned before `Item` text. */
	LeadingVisual: typeof ActionListLeadingVisual;
	/** Icon (or similar) positioned after `Item` text. */
	TrailingVisual: typeof ActionListTrailingVisual;
	/** Heading for an `ActionList`. */
	Heading: typeof ActionListHeading;
	/** Heading for `ActionList.Group` */
	GroupHeading: typeof ActionListGroupHeading;
	/** Secondary action */
	TrailingAction: typeof ActionListTrailingAction;
} = Object.assign(ActionListRoot, {
	Group: ActionListGroup,
	Item: ActionListItem,
	LinkItem: ActionListLinkItem,
	Divider: ActionListDivider,
	Description: ActionListDescription,
	LeadingVisual: ActionListLeadingVisual,
	TrailingVisual: ActionListTrailingVisual,
	Heading: ActionListHeading,
	GroupHeading: ActionListGroupHeading,
	TrailingAction: ActionListTrailingAction
});
