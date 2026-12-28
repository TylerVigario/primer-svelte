import ActionListDivider from '../ActionList/ActionListDivider.svelte';
import ActionMenuRoot from './ActionMenu.svelte';
import ActionMenuAnchor from './ActionMenuAnchor.svelte';
import ActionMenuButton from './ActionMenuButton.svelte';
import ActionMenuOverlay from './ActionMenuOverlay.svelte';

/** Primer's ActionMenu, with its parts as `ActionMenu.Button` and so on, as Primer exports it. */
export const ActionMenu: typeof ActionMenuRoot & {
	/** The Button that opens the menu. */
	Button: typeof ActionMenuButton;
	/** The button that opens the menu, for one the app draws, or the item that opens a submenu. */
	Anchor: typeof ActionMenuAnchor;
	/** What the menu shows while it is open. */
	Overlay: typeof ActionMenuOverlay;
	/** Visually separates items or groups, as ActionList.Divider does. */
	Divider: typeof ActionListDivider;
} = Object.assign(ActionMenuRoot, {
	Button: ActionMenuButton,
	Anchor: ActionMenuAnchor,
	Overlay: ActionMenuOverlay,
	Divider: ActionListDivider
});
