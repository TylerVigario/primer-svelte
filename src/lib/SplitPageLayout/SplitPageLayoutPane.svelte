<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Pane in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in what ../PageLayout/PageLayoutPane.svelte says, as that its ref and
	`currentWidth` can be bound.
-->
<!--
	@component
	A pane at the start of a SplitPageLayout's content, with a line between them. It stays in view while
	the content scrolls. What overflows it scrolls, and then it is a region that needs an `aria-label`
	or `aria-labelledby`.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutPaneProps } from './types.js';

	let {
		position = 'start',
		sticky = true,
		padding = 'normal',
		divider = 'line',
		currentWidth = $bindable(),
		ref = $bindable(),
		...rest
	}: SplitPageLayoutPaneProps = $props();
</script>

<PageLayout.Pane
	data-component="SplitPageLayout.Pane"
	{position}
	{sticky}
	{padding}
	{divider}
	{...rest}
	bind:currentWidth
	bind:ref
/>
