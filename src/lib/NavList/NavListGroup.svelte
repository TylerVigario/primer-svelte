<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Group in
	packages/react/src/NavList/NavList.tsx, in github.com/primer/react.

	It departs from Primer only in that its heading is a snippet, where Primer's group finds it among its
	children.
-->
<!--
	@component
	A related set of items in a NavList, under a heading.
-->
<script lang="ts">
	import ActionListDivider from '../ActionList/ActionListDivider.svelte';
	import ActionListGroup from '../ActionList/ActionListGroup.svelte';
	import ActionListGroupHeading from '../ActionList/ActionListGroupHeading.svelte';
	import { getNavListContext, groupHeadingLevel } from './NavListContext.svelte.js';
	import type { NavListGroupProps } from './types.js';

	let { title, groupHeading, hideDivider = false, ...rest }: NavListGroupProps = $props();

	const list = getNavListContext();
</script>

{#snippet titled()}
	<ActionListGroupHeading as={groupHeadingLevel(list)} data-component="ActionList.GroupHeading">
		{title}
	</ActionListGroupHeading>
{/snippet}

{#if !hideDivider}<ActionListDivider />{/if}
<ActionListGroup {...rest} groupHeading={groupHeading ?? (title ? titled : undefined)} />
