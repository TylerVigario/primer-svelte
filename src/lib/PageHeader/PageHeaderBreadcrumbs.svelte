<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Breadcrumbs in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is Breadcrumbs, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Breadcrumbs beside the title.
-->
<script lang="ts">
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = false }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['Breadcrumbs', className]}
	data-component="PH_Breadcrumbs"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.Breadcrumbs {
		display: flex;
		padding-right: var(--base-size-8);
		font-size: var(--text-body-size-medium, 0.875rem);
		font-weight: var(--base-text-weight-normal);
		line-height: var(--text-body-lineHeight-medium, 1.4285);
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: breadcrumbs;
		grid-row: var(--grid-row-order-breadcrumbs);
		align-items: center;
	}
</style>
