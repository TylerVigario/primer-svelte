<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TrailingAction in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is TrailingAction, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	An action after the title, drawn on regular and wide viewports unless `hidden` says otherwise.
-->
<script lang="ts">
	import { getHiddenDataAttributes, hiddenOnNarrow } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = hiddenOnNarrow }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['TrailingAction', className]}
	data-component="PH_TrailingAction"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.TrailingAction {
		display: flex;
		padding-left: var(--base-size-8);
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: trailing-action;
		grid-row: var(--grid-row-order-trailing-action);
		align-items: center;
	}
</style>
