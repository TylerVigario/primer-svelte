<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): LoadingItem and SkeletonItem in
	packages/react/src/TreeView/TreeView.tsx, and their styles in TreeView.module.css, in
	github.com/primer/react.

	What it departs from Primer in is in TreeViewSubTree.svelte.
-->
<!--
	@component
	What a TreeView's subtree whose items are loading has in their place: a spinner, or as many gray lines
	as there are items on their way.
-->
<script lang="ts">
	import SkeletonAvatar from '../SkeletonAvatar/SkeletonAvatar.svelte';
	import SkeletonText from '../SkeletonText/SkeletonText.svelte';
	import Spinner from '../Spinner/Spinner.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { setSubTreeContext } from './TreeViewContext.js';
	import TreeViewItem from './TreeViewItem.svelte';
	import TreeViewLeadingVisual from './TreeViewLeadingVisual.svelte';

	let { count, ref = $bindable() }: { count?: number; ref?: HTMLLIElement | null } = $props();

	const id = $props.id();
	// Isn't counted as an item.
	setSubTreeContext({ isLoading: true });
</script>

{#snippet spinner()}
	<TreeViewLeadingVisual><Spinner size="small" /></TreeViewLeadingVisual>
{/snippet}

<TreeViewItem {id} leadingVisual={count ? undefined : spinner} bind:ref>
	{#if count}
		{#each { length: count }, index (index)}
			<span class="TreeViewSkeletonItemContainerStyle">
				<SkeletonAvatar size={16} square />
				<SkeletonText class="TreeItemSkeletonTextStyles" width="var(--tree-item-loading-width)" />
			</span>
		{/each}
		<VisuallyHidden as="div">Loading {count} items</VisuallyHidden>
	{:else}
		<span class="Message">Loading...</span>
	{/if}
</TreeViewItem>

<style>
	.Message {
		color: var(--fgColor-muted);
	}

	.TreeViewSkeletonItemContainerStyle {
		display: flex;
		align-items: center;
		column-gap: 0.5rem;
		height: 2rem;

		@media (pointer: coarse) {
			height: 2.75rem;
		}

		&:nth-of-type(5n + 1) {
			--tree-item-loading-width: 67%;
		}

		&:nth-of-type(5n + 2) {
			--tree-item-loading-width: 47%;
		}

		&:nth-of-type(5n + 3) {
			--tree-item-loading-width: 73%;
		}

		&:nth-of-type(5n + 4) {
			--tree-item-loading-width: 64%;
		}

		&:nth-of-type(5n + 5) {
			--tree-item-loading-width: 50%;
		}
	}
</style>
