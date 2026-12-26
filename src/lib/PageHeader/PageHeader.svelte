<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Root in
	packages/react/src/PageHeader/PageHeader.tsx, and PageHeader.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer in that a part hidden on regular viewports and not on wide ones is drawn on
	wide ones, as said in hiddenDataAttributes.ts, where Primer's stays hidden.

	It departs from Primer where Svelte needs it to:
	- Its ref is a bindable prop, where React forwards a ref.
	- Its root has no data-title-size-variant, data-has-nav or data-nav-hidden attributes, which
	  Primer reads from its TitleArea's and Navigation's props. A Svelte component can't read its
	  children's props, so its stylesheet asks with :has() for the attributes TitleArea and
	  Navigation carry themselves, among its own children, and those rules are as specific as
	  Primer's.
	- It checks its title area for interactive items once, when it is first drawn, where Primer
	  checks each time it draws. It finds its context area and leading action among the elements
	  it draws, where Primer finds them among its children.
	- Its types take the props Primer documents for it. Primer's type also accepts a div's
	  attributes, which it doesn't draw.
	- Its class is PageHeader, where Primer's CSS modules give it a hashed name. Svelte adds its
	  scoping class to each rule, so every rule but those above is one class more specific than
	  Primer's.

	It takes a fix Primer made after 38.50.0, in primer/react pull request 9165: it counts an item
	with a tabindex as interactive only when the tabindex isn't negative. In 38.50.0 a negative
	tabindex counts too, so a Title focused from script warns, though it adds no Tab stop.
-->
<!--
	@component
	The top of a page: its title, with the context, actions, description and navigation around it.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import { onMount } from 'svelte';
	import { warning } from '../internal/utils/warning.js';
	import type { PageHeaderProps } from './types.js';

	let {
		children,
		class: className,
		as = 'div',
		'aria-label': ariaLabel,
		role,
		hasBorder,
		ref = $bindable()
	}: PageHeaderProps = $props();

	let root: HTMLElement | null | undefined;

	function isInteractive(element: HTMLElement) {
		return (
			['a', 'button'].some((selector) => element.matches(selector)) ||
			(element.hasAttribute('role') && element.getAttribute('role') === 'button') ||
			(element.hasAttribute('link') && element.getAttribute('role') === 'link') ||
			(element.hasAttribute('tabindex') && element.tabIndex >= 0)
		);
	}

	// PageHeader.TitleArea is the first element in the DOM even when it is not visually the first.
	// Context area and leading action, when given, should come after the title (a heading), so that
	// screen reader users moving by heading don't miss them.
	onMount(() => {
		if (!DEV || !root || root.children.length <= 0) return;
		const parts = [...root.children].map((child) => child.getAttribute('data-component'));
		const titleArea = [...root.children].find(
			(child) => child instanceof HTMLElement && child.dataset.component === 'TitleArea'
		);
		// It is very unlikely to have a PageHeader without a TitleArea, but we still want to make sure we don't break the page if that happens.
		if (!titleArea) return;
		const hasContextArea = parts.includes('PageHeader.ContextArea');
		const hasLeadingAction = parts.includes('PH_LeadingAction');
		// Check if TitleArea has any interactive children or grandchildren.
		const hasInteractiveContent = [...titleArea.childNodes].some(
			(child) =>
				(child instanceof HTMLElement && isInteractive(child)) ||
				[...child.childNodes].some(
					(grandchild) => grandchild instanceof HTMLElement && isInteractive(grandchild)
				)
		);
		warning(
			hasInteractiveContent && (hasContextArea || hasLeadingAction),
			'When PageHeader.ContextArea or PageHeader.LeadingAction is present, we recommended not to include any interactive items in the PageHeader.TitleArea to make sure the focus order is logical.'
		);
	});
</script>

<svelte:element
	this={as}
	bind:this={
		() => root,
		(drawn) => {
			root = drawn;
			ref = drawn;
		}
	}
	class={['PageHeader', className]}
	data-component="PageHeader"
	data-has-border={hasBorder ? 'true' : undefined}
	aria-label={ariaLabel}
	{role}
>
	{@render children?.()}
</svelte:element>

<style>
	.PageHeader {
		/* Grid Row Order */
		--grid-row-order-context-area: 1;
		--grid-row-order-leading-action: 2;
		--grid-row-order-breadcrumbs: 2;
		--grid-row-order-title-area: 2;
		--grid-row-order-trailing-action: 2;
		--grid-row-order-actions: 2;
		--grid-row-order-description: 3;
		--grid-row-order-navigation: 4;

		/* Title Area Region Order */
		--title-area-region-order-leading-visual: 0;
		--title-area-region-order-title: 1;
		--title-area-region-order-trailing-visual: 2;

		/* Context Area Region Order */
		--context-area-region-order-parent-link: 0;
		--context-area-region-order-context-bar: 1;
		--context-area-region-order-context-area-actions: 2;

		display: grid;

		/* We have max 5 columns. */
		grid-template-columns: auto auto auto auto 1fr;
		grid-template-areas:
			'context-area context-area context-area context-area context-area'
			'leading-action breadcrumbs title-area trailing-action actions'
			'description description description description description'
			'navigation navigation navigation navigation navigation';

		/*
			line-height is calculated with calc(height/font-size) and the below numbers are from @primer/primitives.
			--custom-font-size, --custom-line-height, --custom-font-weight are custom properties that can be used to override the below values.
			We don't want these values to be overridden but still want to allow consumers to override them if needed.

			Primer's root carries its TitleArea's size, and whether its Navigation is drawn and hidden, as
			data attributes it reads from its children. A Svelte component can't read its children, so these
			rules ask with :has() for the attributes TitleArea and Navigation carry themselves, as Primer's
			did before 38.0, among the root's own children only, as Primer's 38.50.0 does. :where() keeps
			each rule as specific as Primer's.
		*/
		&:where(:has(> :global([data-component='TitleArea'][data-size-variant='large']))) {
			font-size: var(--custom-font-size, var(--text-title-size-large, 2rem));
			font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
			line-height: var(
				--custom-line-height,
				var(--text-title-lineHeight-large, 1.5)
			); /* calc(48/32) */

			--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));
		}

		&:where(:has(> :global([data-component='TitleArea'][data-size-variant='medium']))) {
			font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
			font-weight: var(--custom-font-weight, var(--base-text-weight-semibold, 600));
			line-height: var(
				--custom-line-height,
				var(--text-title-lineHeight-medium, 1.6)
			); /* calc(32/20) */

			--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
		}

		&:where(:has(> :global([data-component='TitleArea'][data-size-variant='subtitle']))) {
			font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
			font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
			line-height: var(
				--custom-line-height,
				var(--text-title-lineHeight-medium, 1.6)
			); /* calc(32/20) */

			--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
		}

		/* Responsive size variants */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-narrow='large']))) {
				font-size: var(--custom-font-size, var(--text-title-size-large, 2rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-narrow='medium']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-semibold, 600));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-narrow='subtitle']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}
		}

		@media (min-width: 48rem) {
			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-regular='large']))) {
				font-size: var(--custom-font-size, var(--text-title-size-large, 2rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-regular='medium']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-semibold, 600));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-regular='subtitle']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}
		}

		@media (min-width: 87.5rem) {
			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-wide='large']))) {
				font-size: var(--custom-font-size, var(--text-title-size-large, 2rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-large, 1.5));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-wide='medium']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-semibold, 600));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}

			&:where(:has(> :global([data-component='TitleArea'][data-size-variant-wide='subtitle']))) {
				font-size: var(--custom-font-size, var(--text-title-size-medium, 1.25rem));
				font-weight: var(--custom-font-weight, var(--base-text-weight-normal, 400));
				line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));

				--title-line-height: var(--custom-line-height, var(--text-title-lineHeight-medium, 1.6));
			}
		}

		&[data-has-border='true']:where(
				:has(> :global([data-component='PH_Navigation'][data-hidden-all]))
			),
		&[data-has-border='true']:where(:not(:has(> :global([data-component='PH_Navigation'])))) {
			border-block-end: var(--borderWidth-thin) solid var(--borderColor-default);
			padding-block-end: var(--base-size-8);
		}

		@media (max-width: calc(48rem - 0.02px)) {
			&[data-has-border='true']:where(
					:has(> :global([data-component='PH_Navigation'][data-hidden-narrow]))
				) {
				border-block-end: var(--borderWidth-thin) solid var(--borderColor-default);
				padding-block-end: var(--base-size-8);
			}
		}

		@media (min-width: 48rem) {
			&[data-has-border='true']:where(
					:has(
						> :global(
							[data-component='PH_Navigation'][data-hidden-regular]:not([data-hidden-wide='false'])
						)
					)
				) {
				border-block-end: var(--borderWidth-thin) solid var(--borderColor-default);
				padding-block-end: var(--base-size-8);
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-has-border='true']:where(
					:has(> :global([data-component='PH_Navigation'][data-hidden-wide='false']))
				) {
				border-block-end: var(--borderWidth-thin) solid var(--borderColor-default);
				padding-block-end: var(--base-size-8);
			}
		}

		@media (min-width: 87.5rem) {
			&[data-has-border='true']:where(
					:has(> :global([data-component='PH_Navigation'][data-hidden-wide='true']))
				) {
				border-block-end: var(--borderWidth-thin) solid var(--borderColor-default);
				padding-block-end: var(--base-size-8);
			}
		}

		& :global([data-component='PH_LeadingAction']),
		& :global([data-component='PH_TrailingAction']),
		& :global([data-component='PH_Actions']),
		& :global([data-component='PH_LeadingVisual']),
		& :global([data-component='PH_TrailingVisual']) {
			height: calc(var(--title-line-height) * 1em);
		}

		& :global([data-hidden-all]) {
			display: none;
		}

		& :global([data-hidden-narrow]) {
			@media (max-width: calc(48rem - 0.02px)) {
				display: none;
			}
		}

		& :global([data-hidden-regular]:where(:not([data-hidden-wide='false']))) {
			@media (min-width: 48rem) {
				display: none;
			}
		}

		& :global([data-hidden-wide='false']) {
			@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
				display: none;
			}
		}

		& :global([data-hidden-wide='true']) {
			@media (min-width: 87.5rem) {
				display: none;
			}
		}
	}
</style>
