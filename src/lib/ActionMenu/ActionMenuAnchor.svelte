<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Anchor in
	packages/react/src/ActionMenu/ActionMenu.tsx, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's menu finds it among its children.

	It departs from Primer in that:
	- it hands its button the attributes that open the menu, for the app to spread on it, as Tooltip does.
	  Primer's clones the element that is its child, and runs that one's `onClick` and `onKeyDown` as well
	  as its own. Here, those given after the attributes take their place.
	- in right-to-left text, the left arrow opens a submenu, and the arrow in its item points left. In
	  Primer's both are the right one (primer/react issue 9376).
	- an item that is disabled, inactive or loading doesn't open its submenu, as it does nothing else either.
	  Primer's does (issue 9382), and its documentation says that an inactive one can be activated.
-->
<!--
	@component
	The button that opens an ActionMenu, for one that isn't an ActionMenu.Button, or the item that opens a
	submenu.

	```svelte
	<ActionMenu.Anchor>
		{#snippet children(anchor)}
			<IconButton {...anchor} aria-label="More">
				{#snippet icon()}<KebabHorizontalIcon />{/snippet}
			</IconButton>
		{/snippet}
	</ActionMenu.Anchor>
	```
-->
<script lang="ts">
	import {
		getActionListContainerContext,
		setActionListContainerContext
	} from '../ActionList/ActionListContext.svelte.js';
	import { useOverlayAnchor } from '../internal/hooks/useOverlayAnchor.svelte.js';
	import { ChevronLeftIcon, ChevronRightIcon } from '../octicons/index.js';
	import { menuOf } from './ActionMenuContext.js';
	import { isRtl } from './menuKeys.js';
	import type { ActionMenuAnchorProps } from './types.js';

	let { children, id }: ActionMenuAnchorProps = $props();

	const menu = menuOf('ActionMenu.Anchor');

	const isLeftwards = $derived(Boolean(menu.anchor && isRtl(menu.anchor)));

	const button = useOverlayAnchor({
		get id() {
			return id ?? menu.anchorId;
		},
		get isOpen() {
			return menu.isOpen;
		},
		get keys() {
			// The up and down arrows go from one item to the next.
			return menu.isSubmenu ? [isLeftwards ? 'ArrowLeft' : 'ArrowRight', ' ', 'Enter'] : undefined;
		},
		get isOff() {
			return menu.isSubmenu
				? (item: HTMLElement) =>
						item.matches('[aria-disabled="true"], [data-inactive], [data-loading="true"]')
				: undefined;
		},
		onOpen: (_, event) => menu.open(event),
		onClose: (gesture) => menu.close(gesture),
		onDraw: (anchor) => menu.setAnchor(anchor)
	});

	if (menu.isSubmenu) {
		// All else is as in the list around it.
		const list = getActionListContainerContext();
		setActionListContainerContext(
			Object.create(list, {
				defaultTrailingVisual: { value: towardSubmenu },
				// Choosing it opens its submenu, and leaves the menu it is in open.
				afterSelect: { value: undefined }
			}) as typeof list
		);
	}
</script>

{#snippet towardSubmenu()}
	{#if isLeftwards}<ChevronLeftIcon />{:else}<ChevronRightIcon />{/if}
{/snippet}

{@render children(button.attributes)}
