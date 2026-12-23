<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ContextBar in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is ContextBar, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Any context above the title, such as breadcrumbs, in place of a ParentLink. Drawn on narrow viewports unless `hidden` says otherwise.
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
	class={['ContextBar', className]}
	data-component="PageHeader.ContextBar"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.ContextBar {
		display: flex;
		order: var(--context-area-region-order-context-bar);
	}
</style>
