import ActionBarRoot from './ActionBar.svelte';
import ActionBarButton from './ActionBarButton.svelte';
import ActionBarDivider from './ActionBarDivider.svelte';
import ActionBarGroup from './ActionBarGroup.svelte';
import ActionBarIconButton from './ActionBarIconButton.svelte';
import ActionBarMenu from './ActionBarMenu.svelte';

/** Primer's ActionBar, with its parts as `ActionBar.IconButton` and so on, as Primer exports it. */
export const ActionBar: typeof ActionBarRoot & {
	/** A button with an icon in place of text. */
	IconButton: typeof ActionBarIconButton;
	/** A button with text. */
	Button: typeof ActionBarButton;
	/** Separates what is before it from what is after it. */
	Divider: typeof ActionBarDivider;
	/** Buttons that go into the menu together. */
	Group: typeof ActionBarGroup;
	/** A button that opens a menu of its own. */
	Menu: typeof ActionBarMenu;
} = Object.assign(ActionBarRoot, {
	IconButton: ActionBarIconButton,
	Button: ActionBarButton,
	Divider: ActionBarDivider,
	Group: ActionBarGroup,
	Menu: ActionBarMenu
});
