<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TitleArea in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It leaves out a ref to its element.

	It departs from Primer only in that its class is TitleArea, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	The title's row: a LeadingVisual, the Title and a TrailingVisual. Its `variant` sizes the title,
	and the PageHeader's actions and visuals with it.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderTitleAreaProps } from './types.js';

	let {
		children,
		class: className,
		hidden = false,
		variant = 'medium'
	}: PageHeaderTitleAreaProps = $props();
</script>

<div
	class={['TitleArea', className]}
	data-component="TitleArea"
	{...getResponsiveAttributes('size-variant', variant)}
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.TitleArea {
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: title-area;
		grid-row: var(--grid-row-order-title-area);
		display: flex;
		gap: var(--stack-gap-condensed);
		flex-direction: row;
		align-items: flex-start;
	}
</style>
