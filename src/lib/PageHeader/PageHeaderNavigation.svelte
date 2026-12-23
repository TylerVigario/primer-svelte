<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Navigation in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, in
	github.com/primer/react.

	It departs from Primer:
	- It warns of a nav without a label in the browser, when first drawn and as its props change,
	  where Primer warns each time it draws, on the server too.
	- Its class is Navigation, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	The page's local navigation, under its description, as a nav when `as="nav"`.
-->
<script lang="ts">
	import { warning } from '../internal/utils/warning.js';
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderNavigationProps } from './types.js';

	let {
		children,
		class: className,
		hidden = false,
		as = 'div',
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy
	}: PageHeaderNavigationProps = $props();

	$effect(() => {
		warning(
			as === 'nav' && !ariaLabel && !ariaLabelledBy,
			'Use `aria-label` or `aria-labelledby` prop to provide an accessible label to the `nav` landmark for assistive technology'
		);
	});
</script>

<!-- Render `aria-label` and `aria-labelledby` only on `nav` elements -->
<svelte:element
	this={as}
	aria-label={as === 'nav' ? ariaLabel : undefined}
	aria-labelledby={as === 'nav' ? ariaLabelledBy : undefined}
	class={['Navigation', className]}
	data-component="PH_Navigation"
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</svelte:element>

<style>
	.Navigation {
		display: block;
		padding-top: var(--base-size-8);
		font-size: var(--text-body-size-medium, 0.875rem);
		font-weight: var(--base-text-weight-normal);
		line-height: var(--text-body-lineHeight-medium, 1.4285);
		/* grid-area first, as Primer's build orders them, so grid-row places it. */
		grid-area: navigation;
		grid-row: var(--grid-row-order-navigation);
	}
</style>
