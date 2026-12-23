<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Description in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its class is Description, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	A description under the title.
-->
<script lang="ts">
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderChildrenProps } from './types.js';

	let { children, class: className, hidden = false }: PageHeaderChildrenProps = $props();
</script>

<div
	class={['Description', className]}
	data-component="PageHeader.Description"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</div>

<style>
	.Description {
		display: flex;
		padding-top: var(--base-size-8);
		font-size: var(--text-body-size-medium, 0.875rem);
		font-weight: var(--base-text-weight-normal);
		line-height: var(--text-body-lineHeight-medium, 1.4285);
		flex-direction: row;
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: description;
		grid-row: var(--grid-row-order-description);
		align-items: center;
		gap: var(--stack-gap-condensed);
	}
</style>
