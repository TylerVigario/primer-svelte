<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TrailingVisual in
	packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.

	What it departs from Primer in is in TreeViewVisual.svelte.
-->
<!--
	@component
	An icon, or something like it, after the text of a TreeView's item.
-->
<script lang="ts">
	import { getItemContext } from './TreeViewContext.js';
	import TreeViewVisual from './TreeViewVisual.svelte';
	import type { TreeViewVisualProps } from './types.js';

	let props: TreeViewVisualProps = $props();

	const item = getItemContext();
</script>

<TreeViewVisual {...props} id={item.trailingVisualId} isExpanded={item.isExpanded} />
