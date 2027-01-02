import TreeViewRoot from './TreeView.svelte';
import TreeViewDirectoryIcon from './TreeViewDirectoryIcon.svelte';
import TreeViewErrorDialog from './TreeViewErrorDialog.svelte';
import TreeViewItem from './TreeViewItem.svelte';
import TreeViewLeadingAction from './TreeViewLeadingAction.svelte';
import TreeViewLeadingVisual from './TreeViewLeadingVisual.svelte';
import TreeViewSubTree from './TreeViewSubTree.svelte';
import TreeViewTrailingVisual from './TreeViewTrailingVisual.svelte';

/** Primer's TreeView, with its parts as `TreeView.Item` and so on, as Primer exports it. */
export const TreeView: typeof TreeViewRoot & {
	/** An item, which can have items inside it. */
	Item: typeof TreeViewItem;
	/** The items inside an item. */
	SubTree: typeof TreeViewSubTree;
	/** A button before an item's chevron, for the mouse only. */
	LeadingAction: typeof TreeViewLeadingAction;
	/** An icon, or something like it, before an item's text. */
	LeadingVisual: typeof TreeViewLeadingVisual;
	/** An icon, or something like it, after an item's text. */
	TrailingVisual: typeof TreeViewTrailingVisual;
	/** A folder, which is open while the item is expanded. */
	DirectoryIcon: typeof TreeViewDirectoryIcon;
	/** Says that the items inside an item couldn't be loaded. */
	ErrorDialog: typeof TreeViewErrorDialog;
} = Object.assign(TreeViewRoot, {
	Item: TreeViewItem,
	SubTree: TreeViewSubTree,
	LeadingAction: TreeViewLeadingAction,
	LeadingVisual: TreeViewLeadingVisual,
	TrailingVisual: TreeViewTrailingVisual,
	DirectoryIcon: TreeViewDirectoryIcon,
	ErrorDialog: TreeViewErrorDialog
});
