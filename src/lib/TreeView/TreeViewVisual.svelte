<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): what LeadingVisual and TrailingVisual in
	packages/react/src/TreeView/TreeView.tsx have in common, and its styles in TreeView.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is TreeViewItemVisual, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	What the visuals of a TreeView's item are drawn in. The item is described by their labels.
-->
<script lang="ts">
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import type { TreeViewVisualProps } from './types.js';

	let {
		id,
		isExpanded,
		label,
		children
	}: TreeViewVisualProps & { id: string; isExpanded: boolean } = $props();
</script>

<VisuallyHidden as="div" aria-hidden="true" {id}>{label}</VisuallyHidden>
<div class="TreeViewItemVisual" aria-hidden="true">{@render children({ isExpanded })}</div>

<style>
	.TreeViewItemVisual {
		display: flex;

		/* The visual icons should appear vertically centered for single-line items, but remain at the top for items that
		 * wrap across more lines. */
		height: var(--custom-line-height, 1.3rem);
		color: var(--fgColor-muted);
		align-items: center;
	}
</style>
