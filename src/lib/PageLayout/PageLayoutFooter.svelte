<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Footer in
	packages/react/src/PageLayout/PageLayout.tsx, and its rules in PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It departs from Primer only in that:
	- hidden on regular viewports and not on wide ones, it is drawn on wide ones, where Primer's stays
	  hidden.
	- its spacing comes from its stylesheet, as said in PageLayout.svelte.
	- its classes are FooterWrapper and FooterContent, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The bottom of a PageLayout, a contentinfo landmark, in its `footer`.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import HorizontalDivider from './HorizontalDivider.svelte';
	import type { PageLayoutFooterProps } from './types.js';
	import { withNarrow } from './withNarrow.js';

	let {
		'aria-label': label,
		'aria-labelledby': labelledBy,
		padding = 'none',
		divider = 'none',
		dividerWhenNarrow = 'inherit',
		hidden = false,
		children,
		class: className,
		style,
		'data-component': dataComponent = 'PageLayout.Footer'
	}: PageLayoutFooterProps = $props();
</script>

<footer
	aria-label={label}
	aria-labelledby={labelledBy}
	data-component={dataComponent}
	{...getResponsiveAttributes('hidden', hidden)}
	class={['FooterWrapper', className]}
	{style}
>
	<HorizontalDivider
		variant={withNarrow(divider, dividerWhenNarrow)}
		class="FooterHorizontalDivider"
	/>
	<div class="FooterContent" data-padding={padding}>
		{@render children?.()}
	</div>
</footer>

<style>
	.FooterWrapper {
		--spacing: var(--spacing-row);

		width: 100%;
		order: var(--region-order-footer);

		margin-top: var(--spacing);

		&:where([data-hidden='true']) {
			display: none;
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-hidden-narrow='true']) {
				display: none;
			}
		}

		/* Regular viewport */
		@media (min-width: 48rem) {
			&:where([data-hidden-regular='true']) {
				display: none;
			}
		}

		/* Wide viewport */
		@media (min-width: 87.5rem) {
			&:where([data-hidden-wide='true']) {
				display: none;
			}

			/* The regular range has no upper end, so what is hidden in it needs showing again. */
			&:where([data-hidden-wide='false']) {
				display: block;
			}
		}
	}

	.FooterContent {
		padding: var(--spacing);

		&:where([data-padding='none']) {
			--spacing: var(--spacing-none);
		}

		&:where([data-padding='condensed']) {
			--spacing: var(--spacing-condensed);
		}

		&:where([data-padding='normal']) {
			--spacing: var(--spacing-normal);
		}
	}
</style>
