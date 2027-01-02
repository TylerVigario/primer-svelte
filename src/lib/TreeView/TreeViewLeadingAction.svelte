<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): LeadingAction in
	packages/react/src/TreeView/TreeView.tsx and its styles in TreeView.module.css, in
	github.com/primer/react.

	It leaves out `label`, which Primer's hides from everyone.

	It departs from Primer only in that its class is TreeViewItemLeadingAction, where Primer's CSS modules give
	it a hashed name, and Svelte adds its scoping class, which makes its rules one class more specific.
-->
<!--
	@component
	A button before the chevron of a TreeView's item, such as a handle to drag it by. It is for the mouse only:
	neither the keyboard nor a screen reader gets to it, so have another way to do the same.
-->
<script lang="ts">
	import { getItemContext } from './TreeViewContext.js';
	import type { TreeViewLeadingActionProps } from './types.js';

	let { children }: TreeViewLeadingActionProps = $props();

	const item = getItemContext();
</script>

<div class="TreeViewItemLeadingAction" aria-hidden="true">
	{@render children({ isExpanded: item.isExpanded })}
</div>

<style>
	.TreeViewItemLeadingAction {
		display: flex;
		color: var(--fgColor-muted);
		grid-area: leadingAction;

		& > :global(button) {
			flex-shrink: 1;
		}
	}
</style>
