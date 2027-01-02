<!-- A TreeView of an item whose items an app loads, with a button before it and one after it. -->
<script lang="ts">
	import { TreeView } from './index.js';
	import type { TreeViewSubTreeState } from './types.js';

	let {
		state: loading,
		names,
		count,
		hasActions = false,
		isBroken = false,
		expanded = $bindable(),
		defaultExpanded,
		onExpandedChange,
		onRetry,
		onDismiss
	}: {
		state?: TreeViewSubTreeState;
		/** What is in it. Without any, its subtree is given no children. */
		names?: string[];
		count?: number;
		hasActions?: boolean;
		isBroken?: boolean;
		expanded?: boolean | null;
		defaultExpanded?: boolean;
		onExpandedChange?: (isExpanded: boolean) => void;
		onRetry?: () => void;
		onDismiss?: () => void;
	} = $props();
</script>

{#snippet icon()}*{/snippet}

{#snippet items()}
	{#if isBroken}
		<TreeView.ErrorDialog {onRetry} {onDismiss}>It is gone</TreeView.ErrorDialog>
	{/if}
	{#each names ?? [] as name (name)}<TreeView.Item id={name}>{name}</TreeView.Item>{/each}
{/snippet}

<button>before</button>
<TreeView aria-label="Files">
	<TreeView.Item
		id="src"
		bind:expanded
		{defaultExpanded}
		{onExpandedChange}
		secondaryActions={hasActions ? [{ label: 'Add', icon, onclick: () => {} }] : undefined}
	>
		src
		{#snippet subTree()}
			<TreeView.SubTree state={loading} {count} children={names || isBroken ? items : undefined} />
		{/snippet}
	</TreeView.Item>
	<TreeView.Item id="last">last</TreeView.Item>
</TreeView>
<button>after</button>
