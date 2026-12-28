<!--
	Test page: a menu as a case has it, between two buttons, with `own`, props of the menu but its `open`, and
	what the page has bound of it.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import type { Entry, MenuCase } from '../../testing/ActionMenuMarkup.js';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import { ActionList } from '../ActionList/index.js';
	import IconButton from '../Button/IconButton.svelte';
	import { KebabHorizontalIcon } from '../octicons/index.js';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import { ActionMenu } from './index.js';
	import type { ActionMenuAnchorAttributes, ActionMenuProps } from './types.js';

	let {
		items,
		opener = 'button',
		text = 'Edit',
		button,
		anchorId,
		overlay,
		list,
		heading: words,
		own,
		open = $bindable(),
		menu = $bindable(),
		beside = $bindable()
	}: Omit<MenuCase, 'click' | 'closed' | 'narrow'> & {
		own?: Record<string, unknown>;
		open?: boolean;
		menu?: HTMLDivElement | null;
		beside?: HTMLElement | null;
	} = $props();

	// Their own types go, as a case may be of any props.
	const Menu = ActionMenu as unknown as Component<ActionMenuProps, object, 'anchorRef' | 'open'>;
	const Button = ActionMenu.Button as unknown as AnyComponent;
	const Item = ActionList.Item as unknown as AnyComponent;
	const LinkItem = ActionList.LinkItem as unknown as AnyComponent;
	const Overlay = ActionMenu.Overlay as unknown as AnyComponent;
	const Group = ActionList.Group as unknown as AnyComponent;
</script>

{#snippet heading()}<ActionList.Heading as="h2">{words}</ActionList.Heading>{/snippet}

{#snippet icon()}<KebabHorizontalIcon />{/snippet}

{#snippet entries(shown: Entry[])}
	{#each shown as entry, index (index)}
		{#if 'divider' in entry}
			<ActionMenu.Divider />
		{:else if 'group' in entry}
			<Group {...entry.own}>
				{#snippet groupHeading()}<ActionList.GroupHeading>
						{entry.group}
					</ActionList.GroupHeading>{/snippet}
				{@render entries(entry.items)}
			</Group>
		{:else if entry.sub}
			<ActionMenu>
				<ActionMenu.Anchor>
					{#snippet children(opens: ActionMenuAnchorAttributes)}
						<Item {...opens} {...entry.own}>{entry.text}</Item>
					{/snippet}
				</ActionMenu.Anchor>
				<Overlay {...entry.overlay}>
					<ActionList>{@render entries(entry.sub)}</ActionList>
				</Overlay>
			</ActionMenu>
		{:else if entry.link}
			<LinkItem {...entry.own}>{entry.text}</LinkItem>
		{:else}
			<Item {...entry.own}>{entry.text}</Item>
		{/if}
	{/each}
{/snippet}

<div style="padding: 60px">
	<div><button type="button">Before</button></div>
	<Menu {...own} bind:open bind:anchorRef={beside}>
		{#if opener === 'button'}
			<Button {...button}>{text}</Button>
		{:else if opener === 'tooltip'}
			<Tooltip text="Edits the file">
				{#snippet children(trigger)}<Button {...trigger} {...button}>{text}</Button>{/snippet}
			</Tooltip>
		{:else if opener !== 'none'}
			<ActionMenu.Anchor id={anchorId}>
				{#snippet children(opens: ActionMenuAnchorAttributes)}
					{#if opener === 'icon'}
						<IconButton {...opens} {icon} aria-label="More actions" />
					{:else if opener === 'item'}
						<ul><Item {...opens}>{text}</Item></ul>
					{:else}
						<Tooltip text="More actions" type="label">
							{#snippet children(trigger)}
								<button type="button" {...opens} {...trigger}>+</button>
							{/snippet}
						</Tooltip>
					{/if}
				{/snippet}
			</ActionMenu.Anchor>
		{/if}
		<Overlay {...overlay} bind:ref={menu}>
			<ActionList heading={words ? heading : undefined} {...list}>
				{@render entries(items)}
			</ActionList>
		</Overlay>
	</Menu>
	<div><button type="button">After</button></div>
</div>
