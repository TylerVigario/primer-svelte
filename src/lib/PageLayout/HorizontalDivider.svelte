<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): HorizontalDivider
	in packages/react/src/PageLayout/PageLayout.tsx, and its rules in PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It departs from Primer only in that:
	- its spacing comes from its PageLayout's stylesheet, as said in PageLayout.svelte.
	- its class is HorizontalDivider, where Primer's CSS modules give it a hashed name, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The line, or filled bar, between the parts of a PageLayout that are above one another.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import type { DividerProps } from './types.js';

	let { variant = 'none', class: className, position }: DividerProps = $props();
</script>

<div
	class={['HorizontalDivider', className]}
	data-component="PageLayout.HorizontalDivider"
	{...getResponsiveAttributes('variant', variant)}
	{...getResponsiveAttributes('position', position)}
></div>

<style>
	.HorizontalDivider {
		--spacing: var(--spacing-row);

		margin-right: calc(-1 * var(--spacing-divider));
		margin-left: calc(-1 * var(--spacing-divider));

		&:where([data-variant='none']) {
			display: none;
		}

		&:where([data-variant='line']) {
			display: block;
			height: 1px;
			background-color: var(--borderColor-default);
		}

		&:where([data-variant='filled']) {
			display: block;
			height: var(--base-size-8);
			background-color: var(--bgColor-inset);
			box-shadow:
				inset 0 -1px 0 0 var(--borderColor-default),
				inset 0 1px 0 0 var(--borderColor-default);
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-variant-narrow='none']) {
				display: none;
			}

			&:where([data-variant-narrow='line']) {
				display: block;
				height: 1px;
				background-color: var(--borderColor-default);
			}

			&:where([data-variant-narrow='filled']) {
				display: block;
				height: var(--base-size-8);
				background-color: var(--bgColor-inset);
				box-shadow:
					inset 0 -1px 0 0 var(--borderColor-default),
					inset 0 1px 0 0 var(--borderColor-default);
			}
		}

		/* Regular viewport */
		@media (min-width: 48rem) {
			&:where([data-variant-regular='none']) {
				display: none;
			}

			&:where([data-variant-regular='line']) {
				display: block;
				height: 1px;
				background-color: var(--borderColor-default);
			}

			&:where([data-variant-regular='filled']) {
				display: block;
				height: var(--base-size-8);
				background-color: var(--bgColor-inset);
				box-shadow:
					inset 0 -1px 0 0 var(--borderColor-default),
					inset 0 1px 0 0 var(--borderColor-default);
			}
		}

		/* Wide viewport */
		@media (min-width: 87.5rem) {
			&:where([data-variant-wide='none']) {
				display: none;
			}

			&:where([data-variant-wide='line']) {
				display: block;
				height: 1px;
				background-color: var(--borderColor-default);
			}

			&:where([data-variant-wide='filled']) {
				display: block;
				height: var(--base-size-8);
				background-color: var(--bgColor-inset);
				box-shadow:
					inset 0 -1px 0 0 var(--borderColor-default),
					inset 0 1px 0 0 var(--borderColor-default);
			}
		}

		@media screen and (min-width: 768px) {
			margin-right: 0 !important;
			margin-left: 0 !important;
		}
	}

	.HeaderHorizontalDivider {
		margin-top: var(--spacing);
	}

	.PaneHorizontalDivider {
		&:where([data-position='start']) {
			margin-top: var(--spacing);
		}

		&:where([data-position='end']) {
			margin-bottom: var(--spacing);
		}

		/* Responsive position */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-position-narrow='start']) {
				margin-top: var(--spacing);
				margin-bottom: 0;
			}

			&:where([data-position-narrow='end']) {
				margin-bottom: var(--spacing);
				margin-top: 0;
			}
		}

		@media (min-width: 48rem) {
			&:where([data-position-regular='start']) {
				margin-top: var(--spacing);
				margin-bottom: 0;
			}

			&:where([data-position-regular='end']) {
				margin-bottom: var(--spacing);
				margin-top: 0;
			}
		}

		@media (min-width: 87.5rem) {
			&:where([data-position-wide='start']) {
				margin-top: var(--spacing);
				margin-bottom: 0;
			}

			&:where([data-position-wide='end']) {
				margin-bottom: var(--spacing);
				margin-top: 0;
			}
		}
	}

	.FooterHorizontalDivider {
		margin-bottom: var(--spacing);
	}
</style>
