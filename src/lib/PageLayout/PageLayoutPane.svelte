<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Pane in
	packages/react/src/PageLayout/PageLayout.tsx, and its rules in PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It leaves out resizing: `resizable`, `minWidth`, `widthStorageKey`, `currentWidth` and
	`onResizeEnd`.

	It departs from Primer in that:
	- its ref is a bindable prop, where React forwards a ref.
	- stuck below a header by `offsetHeader`, it ends at the bottom of the viewport, where Primer's is
	  as tall as the whole viewport, so its end is out of sight.
	- moved to the other side on wide viewports, it has a gap on the side of the content only, where
	  Primer's has one on both sides.
	- its gap is on the side of the content in right-to-left text too, where Primer's is on the other
	  side.
	- hidden on regular viewports and not on wide ones, it is drawn on wide ones, where Primer's stays
	  hidden.
	- it notices content that comes to overflow it later, as said in useOverflow.svelte.ts.
	- its spacing and its named widths come from its stylesheet, as said in PageLayout.svelte. Its
	  style attribute has its offset and its custom width only, when it is given them.
	- its classes are PaneWrapper and Pane, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A pane beside a PageLayout's content, or above or below it on narrow viewports. What overflows it
	scrolls, and then it is a region that needs an `aria-label` or `aria-labelledby`.
-->
<script lang="ts">
	import { useOverflow } from '../internal/hooks/useOverflow.svelte.js';
	import {
		getResponsiveAttributes,
		isResponsiveValue
	} from '../internal/utils/getResponsiveAttributes.js';
	import HorizontalDivider from './HorizontalDivider.svelte';
	import { regionAttributes } from './regionAttributes.js';
	import type { PageLayoutPaneProps } from './types.js';
	import VerticalDivider from './VerticalDivider.svelte';
	import { withNarrow } from './withNarrow.js';

	let {
		'aria-label': label,
		'aria-labelledby': labelledBy,
		position: responsivePosition = 'end',
		positionWhenNarrow = 'inherit',
		width = 'medium',
		padding = 'none',
		divider: responsiveDivider = 'none',
		dividerWhenNarrow = 'inherit',
		sticky = false,
		offsetHeader = 0,
		hidden = false,
		children,
		id,
		class: className,
		style,
		'data-component': dataComponent = 'PageLayout.Pane',
		ref = $bindable()
	}: PageLayoutPaneProps = $props();

	const position = $derived(withNarrow(responsivePosition, positionWhenNarrow));
	const divider = $derived(withNarrow(responsiveDivider, dividerWhenNarrow));

	// None for a 0 without a unit, which the stylesheet couldn't subtract.
	const offset = $derived(
		Number(offsetHeader) === 0
			? undefined
			: `--offset-header:${typeof offsetHeader === 'number' ? `${offsetHeader}px` : offsetHeader}`
	);

	let pane: HTMLDivElement | null | undefined = $state();
	const overflow = useOverflow(() => pane);
</script>

<div
	class={['PaneWrapper', className]}
	style={[offset, style].filter(Boolean).join(';') || undefined}
	{...getResponsiveAttributes('is-hidden', hidden)}
	{...getResponsiveAttributes('position', position)}
	data-sticky={sticky || undefined}
>
	<!-- Show a horizontal divider when viewport is narrow. Otherwise, show a vertical divider. -->
	<HorizontalDivider
		variant={isResponsiveValue(divider) ? divider : { narrow: divider, regular: 'none' }}
		class="PaneHorizontalDivider"
		{position}
	/>
	<div
		bind:this={
			() => pane,
			(drawn) => {
				pane = drawn;
				ref = drawn;
			}
		}
		{...regionAttributes('Pane', overflow.current, label, labelledBy)}
		id={id || undefined}
		class="Pane"
		data-component={dataComponent}
		data-width={typeof width === 'object' ? 'custom' : width}
		data-padding={padding}
		style={typeof width === 'object' ? `--pane-width-custom:${width.default}` : undefined}
	>
		{@render children?.()}
	</div>
	<VerticalDivider
		variant={isResponsiveValue(divider)
			? {
					narrow: 'none',
					regular: divider.regular || 'none',
					wide: divider.wide || divider.regular || 'none'
				}
			: { narrow: 'none', regular: divider }}
		{position}
		class="PaneVerticalDivider"
	/>
</div>

<style>
	.PaneWrapper {
		display: flex;
		width: 100%;
		margin-inline: 0;

		&:where([data-is-hidden='true']) {
			display: none;
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-is-hidden-narrow='true']) {
				display: none;
			}

			&:where([data-position-narrow='end']) {
				margin-top: var(--spacing-row);
				flex-direction: column;
				order: var(--region-order-pane-end);
			}

			&:where([data-position-narrow='start']) {
				margin-bottom: var(--spacing-row);
				flex-direction: column-reverse;
				order: var(--region-order-pane-start);
			}
		}

		/* Base position (non-responsive) - applies at narrow viewports only */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-position='end']) {
				margin-top: var(--spacing-row);
				flex-direction: column;
				order: var(--region-order-pane-end);
			}

			&:where([data-position='start']) {
				margin-bottom: var(--spacing-row);
				flex-direction: column-reverse;
				order: var(--region-order-pane-start);
			}
		}

		@media screen and (min-width: 768px) {
			&:where([data-is-hidden-regular='true']) {
				display: none;
			}

			width: auto;
			margin-top: 0 !important;
			margin-bottom: 0 !important;

			&:where([data-sticky]) {
				position: sticky;
				top: var(--offset-header);
				max-height: calc(100vh - var(--offset-header));
			}

			/* Base position (non-responsive) - applies at regular+ viewports */
			&:where([data-position='end']) {
				margin-inline-start: var(--spacing-column);
				flex-direction: row-reverse;
				order: var(--region-order-pane-end);
			}

			&:where([data-position='start']) {
				margin-inline-end: var(--spacing-column);
				flex-direction: row;
				order: var(--region-order-pane-start);
			}

			&:where([data-position-regular='end']) {
				margin-inline-start: var(--spacing-column);
				flex-direction: row-reverse;
				order: var(--region-order-pane-end);
			}

			&:where([data-position-regular='start']) {
				margin-inline-end: var(--spacing-column);
				flex-direction: row;
				order: var(--region-order-pane-start);
			}
		}

		@media (min-width: 87.5rem) {
			&:where([data-is-hidden-wide='true']) {
				display: none;
			}

			/* The regular range has no upper end, so what is hidden in it needs showing again. */
			&:where([data-is-hidden-wide='false']) {
				display: flex;
			}

			&:where([data-position-wide='end']) {
				margin-inline: var(--spacing-column) 0;
				flex-direction: row-reverse;
				order: var(--region-order-pane-end);
			}

			&:where([data-position-wide='start']) {
				margin-inline: 0 var(--spacing-column);
				flex-direction: row;
				order: var(--region-order-pane-start);
			}
		}
	}

	.Pane {
		width: var(--pane-width-size);
		padding: var(--spacing);

		@media screen and (min-width: 768px) {
			overflow: auto;
		}

		&:where([data-width='small']) {
			--pane-width-size: var(--pane-width-small);
		}

		&:where([data-width='medium']) {
			--pane-width-size: var(--pane-width-medium);
		}

		&:where([data-width='large']) {
			--pane-width-size: var(--pane-width-large);
		}

		&:where([data-width='custom']) {
			--pane-width-size: var(--pane-width-custom);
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
