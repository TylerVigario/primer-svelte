<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): VerticalDivider
	in packages/react/src/PageLayout/PageLayout.tsx, and its rules in PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It leaves out the rules for a line or a filled bar on narrow viewports, where Pane never asks for
	one.

	It departs from Primer only in that:
	- its spacing comes from its PageLayout's stylesheet, as said in PageLayout.svelte.
	- its space is on the side of the pane or sidebar in right-to-left text too, where Primer's is on
	  the other side.
	- its class is VerticalDivider, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The line, or filled bar, between a PageLayout's content and what is beside it.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import type { VerticalDividerProps } from './types.js';

	let { variant = 'none', class: className, position, children }: VerticalDividerProps = $props();
</script>

<div
	class={['VerticalDivider', className]}
	data-component="PageLayout.VerticalDivider"
	{...getResponsiveAttributes('variant', variant)}
	{...getResponsiveAttributes('position', position)}
>
	{@render children?.()}
</div>

<style>
	.VerticalDivider {
		--spacing: var(--spacing-column);

		position: relative;
		height: 100%;

		&:where([data-variant='none']) {
			display: none;
		}

		&:where([data-variant='line']) {
			display: block;
			width: 1px;
			background-color: var(--borderColor-default);
		}

		&:where([data-variant='filled']) {
			display: block;
			width: var(--base-size-8);
			background-color: var(--bgColor-inset);
			box-shadow:
				inset -1px 0 0 0 var(--borderColor-default),
				inset 1px 0 0 0 var(--borderColor-default);
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-variant-narrow='none']) {
				display: none;
			}
		}

		/* Regular viewport */
		@media (min-width: 48rem) {
			&:where([data-variant-regular='none']) {
				display: none;
			}

			&:where([data-variant-regular='line']) {
				display: block;
				width: 1px;
				background-color: var(--borderColor-default);
			}

			&:where([data-variant-regular='filled']) {
				display: block;
				width: var(--base-size-8);
				background-color: var(--bgColor-inset);
				box-shadow:
					inset -1px 0 0 0 var(--borderColor-default),
					inset 1px 0 0 0 var(--borderColor-default);
			}
		}

		/* Wide viewport */
		@media (min-width: 87.5rem) {
			&:where([data-variant-wide='none']) {
				display: none;
			}

			&:where([data-variant-wide='line']) {
				display: block;
				width: 1px;
				background-color: var(--borderColor-default);
			}

			&:where([data-variant-wide='filled']) {
				display: block;
				width: var(--base-size-8);
				background-color: var(--bgColor-inset);
				box-shadow:
					inset -1px 0 0 0 var(--borderColor-default),
					inset 1px 0 0 0 var(--borderColor-default);
			}
		}
	}

	.PaneVerticalDivider {
		/* Base position (non-responsive) */
		&:where([data-position='start']) {
			margin-inline-start: var(--spacing);
		}

		&:where([data-position='end']) {
			margin-inline-end: var(--spacing);
		}

		/* Responsive position */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-position-narrow='start']) {
				margin-inline-start: var(--spacing);
				margin-inline-end: 0;
			}

			&:where([data-position-narrow='end']) {
				margin-inline-end: var(--spacing);
				margin-inline-start: 0;
			}
		}

		@media (min-width: 48rem) {
			&:where([data-position-regular='start']) {
				margin-inline-start: var(--spacing);
				margin-inline-end: 0;
			}

			&:where([data-position-regular='end']) {
				margin-inline-end: var(--spacing);
				margin-inline-start: 0;
			}
		}

		@media (min-width: 87.5rem) {
			&:where([data-position-wide='start']) {
				margin-inline-start: var(--spacing);
				margin-inline-end: 0;
			}

			&:where([data-position-wide='end']) {
				margin-inline-end: var(--spacing);
				margin-inline-start: 0;
			}
		}
	}

	.SidebarVerticalDivider {
		height: auto;
		/* Base position (non-responsive) */
		&:where([data-position='start']) {
			margin-inline-start: var(--spacing-column);
		}

		&:where([data-position='end']) {
			margin-inline-end: var(--spacing-column);
		}

		/* Hide divider in fullscreen mode at narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			:where(:global([data-responsive-variant='fullscreen'])) > & {
				display: none;
			}
		}
	}
</style>
