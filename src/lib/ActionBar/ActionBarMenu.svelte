<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBarMenu in
	packages/react/src/ActionBar/ActionBar.tsx, and what ActionBar draws in its menu for one, in
	github.com/primer/react.

	It departs from Primer in that:
	- its items are written inside it, as an ActionMenu's are. Primer's takes a list with the text, the icons and
	  the handler of each.
	- it has the bar's size. Primer's is always 32 pixels high, which a small bar has no room for (primer/react
	  issue 9656).
	- it can't be opened from the bar's menu while it is disabled (issue 9653) or loading.
	- its menu closes as its button goes into the bar's menu, and the button that opens that has the focus.
	  Primer's stays open (issue 9659).
	- its submenu goes back to its item with the Escape key where it has a returnFocusRef too. Primer's goes to
	  the first item of the menu (issue 9664).
	- its returnFocusRef is the element itself, where React's ref holds it.
	- its ref is a bindable prop, where React forwards a ref. With a callback ref, Primer's menu can't be seen
	  (issue 9661).
-->
<!--
	@component
	An IconButton in an ActionBar that opens a menu. In the bar's own menu, it is an item with a submenu.

	```svelte
	<ActionBar.Menu aria-label="Headings">
		{#snippet icon()}<HeadingIcon />{/snippet}
		<ActionList.Item onSelect={() => heading(1)}>Heading 1</ActionList.Item>
		<ActionList.Item onSelect={() => heading(2)}>Heading 2</ActionList.Item>
	</ActionBar.Menu>
	```
-->
<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import type { ActionMenuAnchorAttributes } from '../ActionMenu/types.js';
	import IconButton from '../Button/IconButton.svelte';
	import type { ActionBarMenuProps } from './types.js';
	import { useActionBarItem } from './useActionBarItem.svelte.js';

	let {
		'aria-label': ariaLabel,
		icon,
		overflowIcon = icon,
		returnFocusRef,
		children,
		id,
		onclick,
		onkeydown,
		ref = $bindable(),
		...rest
	}: ActionBarMenuProps = $props();

	type InButton = { currentTarget: EventTarget & HTMLButtonElement };

	const item = useActionBarItem('ActionBar.Menu', inMenu);

	let isOpen = $state(false);

	// A menu that is open goes with its button.
	$effect.pre(() => {
		if (!item.isOverflowing || !untrack(() => isOpen)) return;
		isOpen = false;
		void tick().then(item.bar.focusMoreButton);
	});
</script>

{#snippet overlay()}
	<ActionMenu.Overlay {returnFocusRef}>
		<ActionList>{@render children?.()}</ActionList>
	</ActionMenu.Overlay>
{/snippet}

{#snippet leadingVisual()}
	<ActionList.LeadingVisual>
		{#if overflowIcon !== 'none'}{@render overflowIcon()}{/if}
	</ActionList.LeadingVisual>
{/snippet}

{#snippet inMenu()}
	<ActionMenu>
		<ActionMenu.Anchor>
			{#snippet children(anchor)}
				<ActionList.Item
					{...anchor}
					disabled={Boolean(rest.disabled)}
					loading={rest.loading}
					leadingVisual={overflowIcon === 'none' ? undefined : leadingVisual}
				>
					{ariaLabel}
				</ActionList.Item>
			{/snippet}
		</ActionMenu.Anchor>
		{@render overlay()}
	</ActionMenu>
{/snippet}

<ActionMenu bind:open={isOpen}>
	<ActionMenu.Anchor id={id ?? undefined}>
		{#snippet children(anchor: ActionMenuAnchorAttributes)}
			<IconButton
				variant="invisible"
				size={item.bar.size}
				{...rest}
				{...anchor}
				{icon}
				aria-label={ariaLabel}
				{...item.attributes}
				data-component="ActionBar.Menu.IconButton"
				onclick={(event: MouseEvent & InButton) => {
					onclick?.(event);
					anchor.onclick(event);
				}}
				onkeydown={(event: KeyboardEvent & InButton) => {
					onkeydown?.(event);
					anchor.onkeydown(event);
				}}
				bind:ref
			/>
		{/snippet}
	</ActionMenu.Anchor>
	{@render overlay()}
</ActionMenu>
