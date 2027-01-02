<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TrailingAction in
	packages/react/src/TreeView/TreeView.tsx and its styles in TreeView.module.css, in
	github.com/primer/react.

	What it departs from Primer in is in TreeViewItem.svelte.
-->
<!--
	@component
	The buttons at the end of a TreeView's item, for the mouse. The keyboard has a list of them, and screen
	readers are told how to open it.
-->
<script lang="ts">
	import Button from '../Button/Button.svelte';
	import IconButton from '../Button/IconButton.svelte';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import type { TreeItem } from './TreeViewContext.js';
	import type { TreeViewSecondaryAction } from './types.js';

	let {
		id,
		actions,
		shortcutText,
		item
	}: {
		id: string;
		actions: TreeViewSecondaryAction[];
		shortcutText: string;
		item: TreeItem;
	} = $props();

	// A press leaves the focus on the button, which the next key gives back to the item.
	const giveBack = () => item.element?.focus();

	const attributesOf = ({ label, onclick, class: className }: TreeViewSecondaryAction) =>
		({
			class: className,
			variant: 'invisible',
			'aria-label': label,
			'aria-hidden': true,
			tabindex: -1,
			onclick: () => onclick(),
			onkeydown: giveBack
		}) as const;
</script>

<VisuallyHidden as="div" {id}>- {shortcutText}</VisuallyHidden>
<div class="TreeViewItemTrailingAction" aria-hidden="true">
	{#each actions as action, index (index)}
		{#if action.count}
			<Tooltip text={action.label}>
				{#snippet children(trigger)}
					<Button
						{...trigger}
						{...attributesOf(action)}
						leadingVisual={action.icon}
						count={action.count}
					/>
				{/snippet}
			</Tooltip>
		{:else}
			<IconButton {...attributesOf(action)} icon={action.icon} />
		{/if}
	{/each}
</div>

<style>
	.TreeViewItemTrailingAction {
		display: flex;
		color: var(--fgColor-muted);
		grid-area: trailingAction;

		& > :global(*) {
			flex-shrink: 1;
		}
	}
</style>
