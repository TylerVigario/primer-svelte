<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): SubTree in
	packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- it says that there are no items wherever none are drawn. Primer's says so to screen readers only where it
	  is given an empty list (primer/react issue 9707).
	- items that are loaded while it is collapsed are said to be loaded. Primer's says that it is empty (issue
	  9708).
	- "Loading..." and "No items found" are in muted text, for which Primer's have a class with no styles (issue
	  9711).
	- the lines in place of the items that load are of several widths, as Primer's stylesheet has them, which
	  an inline style overrides there (issue 9712).
-->
<!--
	@component
	The items inside an item of a TreeView, which are on the page while it is expanded.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import TreeViewEmptyItem from './TreeViewEmptyItem.svelte';
	import TreeViewLoadingItem from './TreeViewLoadingItem.svelte';
	import { getItemContext, getTreeContext, setSubTreeContext } from './TreeViewContext.js';
	import type { TreeViewSubTreeProps } from './types.js';

	let { state: loading, count, 'aria-label': ariaLabel, children }: TreeViewSubTreeProps = $props();

	const tree = getTreeContext();
	const item = getItemContext();

	let itemCount = $state(0);
	setSubTreeContext({
		addItem() {
			itemCount += 1;
			return () => (itemCount -= 1);
		}
	});

	const isLoaded = $derived(loading === undefined || loading === 'done');
	$effect.pre(() => item.setEmpty(isLoaded && !children));

	const label = $derived(ariaLabel || item.label);

	let list = $state<HTMLElement>();
	let loadingItem = $state<HTMLLIElement | null>();
	let wasFocused = false;
	let before: typeof loading;

	// Apart from the other props, any of which would run the effects below again as it changes.
	const now = $derived(loading);

	$effect.pre(() => {
		if (now === 'done') wasFocused = Boolean(loadingItem) && loadingItem === document.activeElement;
	});

	$effect(() => {
		const after = now;
		untrack(() => {
			if (after === 'loading') tree.announce(`${item.name} content loading`);
			if (after === 'done' && before === 'loading') {
				const isEmpty = !children || (item.isExpanded && !itemCount);
				tree.announce(`${item.name} ${isEmpty ? 'is empty' : 'content loaded'}`);
				// From the item that said that they were loading, which is gone.
				if (wasFocused)
					(list?.querySelector<HTMLElement>('[role="treeitem"]') ?? item.element)?.focus();
			}
			before = after;
		});
	});
</script>

{#if item.isExpanded}
	<ul
		bind:this={list}
		id={item.subTreeId}
		role="group"
		class="TreeViewSubTree"
		aria-label={label}
		aria-labelledby={label ? undefined : item.labelledBy}
	>
		{#if loading === 'loading'}
			<TreeViewLoadingItem {count} bind:ref={loadingItem} />
		{:else}
			{@render children?.()}
			{#if isLoaded && !itemCount}<TreeViewEmptyItem />{/if}
		{/if}
	</ul>
{/if}

<style>
	.TreeViewSubTree {
		padding: 0;
		margin: 0;
		list-style: none;
	}
</style>
