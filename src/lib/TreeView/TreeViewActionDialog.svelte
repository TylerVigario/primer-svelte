<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionDialog in
	packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.

	What it departs from Primer in is in TreeViewItem.svelte.
-->
<!--
	@component
	The secondary actions of a TreeView's item, to choose one from with the keyboard.
-->
<script lang="ts">
	import { flushSync } from 'svelte';
	import { ActionList } from '../ActionList/index.js';
	import { Dialog } from '../Dialog/index.js';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import type { TreeViewSecondaryAction } from './types.js';

	let { actions, onClose }: { actions: TreeViewSecondaryAction[]; onClose: () => void } = $props();

	function run(action: TreeViewSecondaryAction) {
		// The item has the focus back before the action, which can take it elsewhere.
		flushSync(onClose);
		action.onclick();
	}
</script>

<Dialog title="Supplemental actions" {onClose}>
	<ActionList>
		{#each actions as action, index (index)}
			<ActionList.Item onSelect={() => run(action)}>
				{#snippet leadingVisual()}
					<ActionList.LeadingVisual>{@render action.icon()}</ActionList.LeadingVisual>
				{/snippet}
				{action.label}
				{#snippet trailingVisual()}
					{#if action.count}
						<ActionList.TrailingVisual>
							{action.count}<VisuallyHidden>items</VisuallyHidden>
						</ActionList.TrailingVisual>
					{/if}
				{/snippet}
			</ActionList.Item>
		{/each}
	</ActionList>
</Dialog>
