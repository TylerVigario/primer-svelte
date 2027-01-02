<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): DirectoryIcon in
	packages/react/src/TreeView/TreeView.tsx and its styles in TreeView.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that its class is TreeViewDirectoryIcon, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	A folder, which is open while the TreeView's item that it is in is expanded. It goes in a
	`TreeView.LeadingVisual`.
-->
<script lang="ts">
	import { FileDirectoryFillIcon, FileDirectoryOpenFillIcon } from '../octicons/index.js';
	import { getItemContext } from './TreeViewContext.js';

	const item = getItemContext();
</script>

<div class="TreeViewDirectoryIcon">
	{#if item.isExpanded}<FileDirectoryOpenFillIcon />{:else}<FileDirectoryFillIcon />{/if}
</div>

<style>
	.TreeViewDirectoryIcon {
		display: grid;
		color: var(--treeViewItem-leadingVisual-iconColor-rest);
	}
</style>
