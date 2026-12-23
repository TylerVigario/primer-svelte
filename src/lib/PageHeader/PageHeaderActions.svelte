<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Actions in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is Actions, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	The page's actions, at the end of the title's row.
-->
<script lang="ts">
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = false }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['Actions', className]}
	data-component="PH_Actions"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.Actions {
		display: flex;
		min-width: max-content;
		padding-left: var(--base-size-8);
		flex-direction: row;
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: actions;
		grid-row: var(--grid-row-order-actions);
		gap: var(--stack-gap-condensed);
		justify-content: flex-end;
		align-items: center;
	}
</style>
