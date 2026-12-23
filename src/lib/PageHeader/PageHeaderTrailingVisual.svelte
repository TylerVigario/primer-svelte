<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TrailingVisual in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is TrailingVisual, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	A visual after the title, in the title area.
-->
<script lang="ts">
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = false }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['TrailingVisual', className]}
	data-component="PH_TrailingVisual"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.TrailingVisual {
		/* using flex and order to display the trailing visual in the title area. */
		display: flex;
		order: var(--title-area-region-order-trailing-visual);
		align-items: center;
	}
</style>
