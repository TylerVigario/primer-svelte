<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): OverflowMenu in
	packages/react/src/Breadcrumbs/Breadcrumbs.tsx, with its rule in Breadcrumbs.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- its button doesn't say that it opens a menu, with `aria-haspopup`, as what it opens is a list of links
	  (primer/react issue 9595).
	- its button's name says "item" where there is one (issue 9596).
-->
<!--
	@component
	The button for the crumbs that there is no room for, and the list of them that it opens.
-->
<script lang="ts">
	import IconButton from '../Button/IconButton.svelte';
	import { KebabHorizontalIcon } from '../octicons/index.js';
	import type { Crumb } from './BreadcrumbsContext.js';
	import BreadcrumbsMenuOverlay from './BreadcrumbsMenuOverlay.svelte';

	let {
		count,
		crumbs,
		open = $bindable(),
		button = $bindable(),
		overlay = $bindable()
	}: {
		/** How many crumbs are in it. */
		count: number;
		/** Those crumbs, with the items they have in the row. */
		crumbs: readonly (readonly [item: Element, crumb: Crumb])[];
		open: boolean;
		button: HTMLButtonElement | null | undefined;
		overlay: HTMLElement | null | undefined;
	} = $props();
</script>

{#snippet icon()}<KebabHorizontalIcon />{/snippet}

<div class="MenuDetails" data-component="Breadcrumbs.MenuItem">
	<IconButton
		bind:ref={button}
		aria-label="{count} more breadcrumb {count === 1 ? 'item' : 'items'}"
		aria-expanded={open}
		onclick={() => (open = !open)}
		variant="invisible"
		size="small"
		{icon}
		tooltipDirection="e"
		_privateDisableTooltip={open}
	/>
	{#if open}
		<BreadcrumbsMenuOverlay
			{crumbs}
			{button}
			bind:ref={overlay}
			onClose={(isDone) => {
				open = false;
				if (isDone) button?.focus();
			}}
		/>
	{/if}
</div>

<style>
	.MenuDetails {
		position: relative;
		display: inline-block;
	}
</style>
