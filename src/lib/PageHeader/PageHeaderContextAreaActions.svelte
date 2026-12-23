<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ContextAreaActions in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is ContextAreaActions, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Actions in the context area, drawn on narrow viewports unless `hidden` says otherwise.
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
	class={['ContextAreaActions', className]}
	data-component="PageHeader.ContextAreaActions"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.ContextAreaActions {
		display: flex;
		flex-direction: row;
		order: var(--context-area-region-order-context-area-actions);
		align-items: center;
		gap: var(--stack-gap-condensed);
		flex-grow: 1;
		justify-content: flex-end;
	}
</style>
