<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Heading in
	packages/react/src/NavList/NavList.tsx, and its styles in NavList.module.css, in github.com/primer/react.

	It departs from Primer only in that its class is NavListHeading, where Primer's CSS modules give it a
	hashed name.
-->
<!--
	@component
	The heading of a NavList, which names the navigation. The headings of its groups are one level below it.
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { untrack } from 'svelte';
	import { tellOwnId } from '../ActionList/ActionListContext.svelte.js';
	import Heading from '../Heading/Heading.svelte';
	import { getNavListContext } from './NavListContext.svelte.js';
	import type { NavListHeadingProps } from './types.js';

	let {
		as = 'h2',
		visuallyHidden = false,
		class: className,
		id,
		...rest
	}: NavListHeadingProps = $props();

	const list = getNavListContext();
	tellOwnId(() => id, list.setOwnHeadingId);

	// The groups are drawn after it, on the server too, where there are no effects.
	if (!BROWSER) untrack(() => list.setHeading?.(as));
	$effect.pre(() => {
		list.setHeading?.(as);
		return () => list.setHeading?.(undefined);
	});
</script>

<Heading
	{as}
	variant="small"
	class={[className, visuallyHidden ? 'InternalVisuallyHidden' : 'NavListHeading']}
	data-component="NavList.Heading"
	{...rest}
	id={id ?? list.headingId}
/>

<style>
	:global(.Heading.NavListHeading) {
		margin-block-end: var(--base-size-8);
		margin-inline-start: calc(var(--control-medium-paddingInline-condensed) + var(--base-size-8));
	}

	/* _VisuallyHidden.module.css */
	:global(.Heading.InternalVisuallyHidden[data-component='NavList.Heading']) {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
