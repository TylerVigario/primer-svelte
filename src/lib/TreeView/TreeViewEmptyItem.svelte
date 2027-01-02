<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): EmptyItem in
	packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.

	What it departs from Primer in is in TreeViewSubTree.svelte.
-->
<!--
	@component
	What a TreeView's subtree without any items has in their place.
-->
<script lang="ts">
	import { setSubTreeContext } from './TreeViewContext.js';
	import TreeViewItem from './TreeViewItem.svelte';

	const id = $props.id();
	// Isn't counted as an item.
	setSubTreeContext({});
</script>

<TreeViewItem {id}><span class="Message">No items found</span></TreeViewItem>

<style>
	.Message {
		color: var(--fgColor-muted);
	}
</style>
