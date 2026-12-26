<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Sidebar in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in what ../PageLayout/PageLayoutSidebar.svelte says, as that its ref and
	`currentWidth` can be bound.
-->
<!--
	@component
	A sidebar as tall as a SplitPageLayout, with a line beside it, in its `sidebar`. What overflows it
	scrolls, and then it is a region that needs an `aria-label` or `aria-labelledby`.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutSidebarProps } from './types.js';

	let {
		padding = 'normal',
		divider = 'line',
		currentWidth = $bindable(),
		ref = $bindable(),
		...rest
	}: SplitPageLayoutSidebarProps = $props();
</script>

<PageLayout.Sidebar
	data-component="SplitPageLayout.Sidebar"
	{padding}
	{divider}
	{...rest}
	bind:currentWidth
	bind:ref
/>
