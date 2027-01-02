<!-- A TreeView of a case's items, each with what the case gives it. -->
<script lang="ts">
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { TreeCase, TreeItemCase } from '../../testing/TreeViewMarkup.js';
	import { IconButton } from '../index.js';
	import { GrabberIcon, PlusIcon } from '../octicons/index.js';
	import { TreeView } from './index.js';

	let {
		tree = {},
		items,
		onSelect,
		onExpandedChange,
		onAction
	}: TreeCase & {
		onSelect?: (id: string, event: Event) => void;
		onExpandedChange?: (id: string, isExpanded: boolean) => void;
		onAction?: (label: string) => void;
	} = $props();

	// With any of an element's attributes, which the types of an item whose element isn't known don't take.
	const Item = TreeView.Item as unknown as AnyComponent;
</script>

{#snippet plus()}<PlusIcon />{/snippet}
{#snippet grabber()}<GrabberIcon />{/snippet}

{#snippet list(items: TreeItemCase[])}
	{#each items as { id, text = id, props, hasHandle, leading, trailing, actions, items: inside, subTree: its } (id)}
		{#snippet leadingAction()}
			<TreeView.LeadingAction>
				<IconButton icon={grabber} aria-label="Move {id}" variant="invisible" />
			</TreeView.LeadingAction>
		{/snippet}
		{#snippet leadingVisual()}
			<TreeView.LeadingVisual label={leading!.label}>
				{#if leading!.isFolder}<TreeView.DirectoryIcon />{:else}{id[0]}{/if}
			</TreeView.LeadingVisual>
		{/snippet}
		{#snippet trailingVisual()}
			<TreeView.TrailingVisual label={trailing!.label}>{trailing!.text}</TreeView.TrailingVisual>
		{/snippet}
		{#snippet subTree()}
			{#if inside!.length}
				<TreeView.SubTree {...its}>{@render list(inside!)}</TreeView.SubTree>
			{:else}
				<TreeView.SubTree {...its} />
			{/if}
		{/snippet}
		<Item
			{id}
			{...props}
			leadingAction={hasHandle && leadingAction}
			leadingVisual={leading && leadingVisual}
			trailingVisual={trailing && trailingVisual}
			subTree={inside && subTree}
			secondaryActions={actions?.map((action) => ({
				...action,
				icon: plus,
				onclick: () => onAction?.(`${action.label} ${id}`)
			}))}
			onSelect={onSelect && ((event: Event) => onSelect(id, event))}
			onExpandedChange={(isExpanded: boolean) => onExpandedChange?.(id, isExpanded)}
		>
			{text}
		</Item>
	{/each}
{/snippet}

<h2 id="heading">Files</h2>
<TreeView aria-label="Files" {...tree}>{@render list(items)}</TreeView>
