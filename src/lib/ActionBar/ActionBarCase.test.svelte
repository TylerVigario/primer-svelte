<!--
	Test page: an ActionBar as a case has it, in a box of its width.
-->
<script lang="ts">
	import type { ActionMenuAnchorAttributes } from '../ActionMenu/types.js';
	import type { BarCase, BarItem, BarMenuEntry } from '../../testing/ActionBarMarkup.js';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import { PlusIcon, SearchIcon } from '../octicons/index.js';
	import { ActionBar } from './index.js';

	let {
		own,
		items,
		width = 600,
		ref = $bindable()
	}: Omit<BarCase, 'click'> & { ref?: HTMLDivElement | null } = $props();

	// Their own types go, as a case may be of any props.
	const Any = ActionBar as unknown as AnyComponent;
	const Icon = ActionBar.IconButton as unknown as AnyComponent;
	const Button = ActionBar.Button as unknown as AnyComponent;
	const Group = ActionBar.Group as unknown as AnyComponent;
	const Menu = ActionBar.Menu as unknown as AnyComponent;
	const Item = ActionList.Item as unknown as AnyComponent;
</script>

{#snippet icon()}<SearchIcon />{/snippet}

{#snippet other()}<PlusIcon />{/snippet}

{#snippet entry(given: BarMenuEntry, attributes?: ActionMenuAnchorAttributes)}
	{#if !('divider' in given)}
		{#snippet leadingVisual()}
			<ActionList.LeadingVisual>{@render icon()}</ActionList.LeadingVisual>
		{/snippet}
		{#snippet trailingVisual()}
			<ActionList.TrailingVisual>{given.trailing}</ActionList.TrailingVisual>
		{/snippet}
		<Item
			{...attributes}
			{...given.own}
			leadingVisual={given.leading ? leadingVisual : undefined}
			trailingVisual={given.trailing ? trailingVisual : undefined}
		>
			{given.text}
		</Item>
	{/if}
{/snippet}

{#snippet entries(given: BarMenuEntry[])}
	{#each given as one, index (index)}
		{#if 'divider' in one}
			<ActionList.Divider />
		{:else if one.items}
			<ActionMenu>
				<ActionMenu.Anchor>
					{#snippet children(attributes: ActionMenuAnchorAttributes)}
						{@render entry(one, attributes)}
					{/snippet}
				</ActionMenu.Anchor>
				<ActionMenu.Overlay>
					<ActionList>{@render entries(one.items)}</ActionList>
				</ActionMenu.Overlay>
			</ActionMenu>
		{:else}
			{@render entry(one)}
		{/if}
	{/each}
{/snippet}

{#snippet parts(given: BarItem[])}
	{#each given as item, index ('icon' in item ? item.icon : 'text' in item ? item.text : index)}
		{#if 'divider' in item}
			<ActionBar.Divider />
		{:else if 'group' in item}
			<Group {...item.own}>{@render parts(item.group)}</Group>
		{:else if 'menu' in item}
			<Menu
				aria-label={item.menu}
				{icon}
				overflowIcon={item.overflowIcon === 'other' ? other : item.overflowIcon}
				{...item.own}
			>
				{@render entries(item.items)}
			</Menu>
		{:else if 'icon' in item}
			<Icon aria-label={item.icon} {icon} {...item.own} />
		{:else}
			<Button leadingVisual={item.leading ? icon : undefined} {...item.own}>{item.text}</Button>
		{/if}
	{/each}
{/snippet}

<div style:width="{width}px">
	<Any aria-label="Tools" {...own} bind:ref>{@render parts(items)}</Any>
</div>
