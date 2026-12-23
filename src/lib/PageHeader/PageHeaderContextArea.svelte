<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ContextArea in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is ContextArea, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	The context above the title, drawn on narrow viewports unless `hidden` says otherwise: a ParentLink, a ContextBar and ContextAreaActions.
-->
<script lang="ts">
	import { getHiddenDataAttributes, hiddenOnRegularAndWide } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let {
		children,
		class: className,
		hidden = hiddenOnRegularAndWide
	}: PageHeaderChildrenProps = $props();
</script>

<div
	class={['ContextArea', className]}
	data-component="PageHeader.ContextArea"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.ContextArea {
		display: flex;
		padding-bottom: var(--base-size-8);
		font-size: var(--text-body-size-medium, 0.875rem);
		font-weight: var(--base-text-weight-normal);
		line-height: var(--text-body-lineHeight-medium, 1.4285);
		flex-direction: row;
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: context-area;
		grid-row: var(--grid-row-order-context-area);
		align-items: center;
		gap: var(--stack-gap-condensed);
	}
</style>
