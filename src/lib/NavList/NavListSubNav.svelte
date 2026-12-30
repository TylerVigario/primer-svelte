<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): SubNav in
	packages/react/src/NavList/NavList.tsx, and its styles in ActionList.module.css, in github.com/primer/react.

	It departs from Primer in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its class is SubGroup, where Primer's CSS modules give it a hashed name.
-->
<!--
	@component
	The items inside a NavList.Item, up to four levels deep.
-->
<script lang="ts">
	import { warning } from '../internal/utils/warning.js';
	import { getSectionContext } from './NavListContext.svelte.js';
	import type { NavListSubNavProps } from './types.js';

	let { children, ref = $bindable() }: NavListSubNavProps = $props();

	const section = getSectionContext();
	const depth = section.depth ?? 0;

	warning(!depth, 'NavList.SubNav must be a child of a NavList.Item');
	warning(
		depth > 4,
		'NavList.SubNav only supports four levels of nesting. Consider flattening your navigation hierarchy or rethinking your information architecture.'
	);
</script>

{#if depth <= 4}
	<ul
		bind:this={ref}
		class="SubGroup"
		id={section.subNavId}
		aria-labelledby={section.buttonId}
		data-component="NavList.SubNav"
	>
		{@render children?.()}
	</ul>
{/if}

<style>
	/* spacer used to create depth for nested lists */
	.SubGroup > :global(.ActionListItem > .ActionListContent) {
		--subitem-depth: 1;
	}

	.SubGroup :global(.SubGroup > .ActionListItem > .ActionListContent) {
		--subitem-depth: 2;
	}

	.SubGroup :global(.SubGroup .SubGroup > .ActionListItem > .ActionListContent) {
		--subitem-depth: 3;
	}

	.SubGroup :global(.SubGroup .SubGroup .SubGroup > .ActionListItem > .ActionListContent) {
		--subitem-depth: 4;
	}

	.SubGroup :global(.ItemLabel) {
		font-size: var(--text-body-size-small);
	}

	.SubGroup :global(.ActionListItem) {
		margin-inline: 0;
	}
</style>
