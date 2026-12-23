<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): LeadingVisual in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is LeadingVisual, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	A visual before the title, in the title area.
-->
<script lang="ts">
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = false }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['LeadingVisual', className]}
	data-component="PH_LeadingVisual"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.LeadingVisual {
		/* using flex and order to display the leading visual in the title area. */
		display: flex;
		order: var(--title-area-region-order-leading-visual);
		align-items: center;
	}
</style>
