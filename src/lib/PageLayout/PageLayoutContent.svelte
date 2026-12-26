<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Content in
	packages/react/src/PageLayout/PageLayout.tsx, and its rules in PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that:
	- hidden on regular viewports and not on wide ones, it is drawn on wide ones, where Primer's stays
	  hidden.
	- its spacing comes from its stylesheet, as said in PageLayout.svelte.
	- its classes are ContentWrapper and Content, where Primer's CSS modules give them hashed names,
	  and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The content of a PageLayout, its main landmark.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import { getPageLayoutContext } from './PageLayoutContext.js';
	import type { PageLayoutContentProps } from './types.js';

	let {
		as = 'main',
		'aria-label': label,
		'aria-labelledby': labelledBy,
		width = 'full',
		padding = 'none',
		hidden = false,
		children,
		class: className,
		style,
		'data-component': dataComponent = 'PageLayout.Content'
	}: PageLayoutContentProps = $props();

	const layout = getPageLayoutContext();
</script>

<svelte:element
	this={as}
	aria-label={label}
	aria-labelledby={labelledBy}
	data-component={dataComponent}
	{style}
	class={['ContentWrapper', className]}
	data-dragging={layout?.paneDragging || undefined}
	{...getResponsiveAttributes('is-hidden', hidden)}
>
	<div class="Content" data-width={width} data-padding={padding}>
		{@render children?.()}
	</div>
</svelte:element>

<style>
	.ContentWrapper {
		display: flex;
		width: 100%;

		/* Hack to prevent overflowing content from pushing the pane region to the next line */
		min-width: 1px;
		flex-direction: column;
		order: var(--region-order-content);

		/* Set flex-basis to 0% to allow flex-grow to control the width of the content region.
      Without this, the content region could wrap onto a different line
      than the pane region on wide viewports if its contents are too wide. */
		flex-basis: 0;
		flex-grow: 1;
		flex-shrink: 1;

		/* While the pane is being resized. */
		&:where([data-dragging]) {
			contain: layout style paint;
			pointer-events: none;
		}

		&:where([data-is-hidden='true']) {
			display: none;
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-is-hidden-narrow='true']) {
				display: none;
			}
		}

		/* Regular viewport */
		@media (min-width: 48rem) {
			&:where([data-is-hidden-regular='true']) {
				display: none;
			}
		}

		/* Wide viewport */
		@media (min-width: 87.5rem) {
			&:where([data-is-hidden-wide='true']) {
				display: none;
			}

			/* The regular range has no upper end, so what is hidden in it needs showing again. */
			&:where([data-is-hidden-wide='false']) {
				display: flex;
			}
		}
	}

	.Content {
		width: 100%;

		padding: var(--spacing);
		margin-right: auto;
		margin-left: auto;
		flex-grow: 1;

		&:where([data-width='medium']) {
			max-width: 768px;
		}

		&:where([data-width='large']) {
			max-width: 1012px;
		}

		&:where([data-width='full']) {
			max-width: 100%;
		}

		&:where([data-width='xlarge']) {
			max-width: 1280px;
		}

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
