<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): GroupHeading in
	packages/react/src/NavList/NavList.tsx, and its styles in NavList.module.css, in github.com/primer/react.

	It departs from Primer only in that its class is NavListGroupHeading, where Primer's CSS modules give it
	a hashed name.
-->
<!--
	@component
	The heading of a NavList.Group, for one that is more than text, such as a link.
-->
<script lang="ts">
	import { getGroupContext } from '../ActionList/ActionListContext.svelte.js';
	import ActionListGroupHeading from '../ActionList/ActionListGroupHeading.svelte';
	import { getNavListContext, groupHeadingLevel } from './NavListContext.svelte.js';
	import type { NavListGroupHeadingProps } from './types.js';

	let { as, class: className, ...rest }: NavListGroupHeadingProps = $props();

	const list = getNavListContext();
	const group = getGroupContext();
</script>

<ActionListGroupHeading
	as={as ?? groupHeadingLevel(list)}
	class={[className, 'NavListGroupHeading']}
	data-component="NavList.GroupHeading"
	headingWrapElement={group.setOwnHeadingId ? 'div' : 'li'}
	{...rest}
/>

<style>
	:global(.NavListGroupHeading > a) {
		color: var(--fgColor-default);
		text-decoration: inherit;
	}

	:global(.NavListGroupHeading > a:hover) {
		text-decoration: underline;
	}
</style>
