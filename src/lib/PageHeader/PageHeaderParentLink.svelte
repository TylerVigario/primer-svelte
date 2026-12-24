<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ParentLink in
	packages/react/src/PageHeader/PageHeader.tsx, and its rule in PageHeader.module.css, with the
	Link it draws, from packages/react/src/Link/Link.tsx and Link.module.css, in
	github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- it draws the element that Primer has Link draw, with Link's class, attributes and rules, and
	  its check of the element, so that its stylesheet reaches it: Svelte drops a rule for an
	  element another component draws.
	- its class is ParentLink, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes its rule one class more specific. Link's rules keep the
	  specificity of Primer's: Svelte puts its scoping class inside Primer's :where() and :is(),
	  and the page's data-a11y-link-underlines, outside the link, is marked global.
-->
<!--
	@component
	A muted link up to the page's parent, with an arrow, drawn on narrow viewports unless `hidden`
	says otherwise.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import { DEV } from 'esm-env';
	import { untrack } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement } from '../Link/types.js';
	import ArrowLeftIcon from '../octicons/__generated__/ArrowLeftIcon.svelte';
	import { getHiddenDataAttributes, hiddenOnRegularAndWide } from './hiddenDataAttributes.js';
	import type { PageHeaderParentLinkProps } from './types.js';

	let {
		children,
		class: className,
		href,
		'aria-label': ariaLabel,
		as,
		hidden = hiddenOnRegularAndWide,
		muted,
		inline,
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Primer's Link's, with no effect.
		hoverColor: _hoverColor,
		ref = $bindable(),
		...rest
	}: PageHeaderParentLinkProps<As> = $props();

	let element = $state<HTMLElement | null>();

	// Primer's Link checks, in development, the element it drew when it was first drawn.
	$effect(() => {
		untrack(() => {
			if (
				DEV &&
				element &&
				!(element instanceof HTMLButtonElement) &&
				!(element instanceof HTMLAnchorElement)
			) {
				console.error(
					'Error: Found `Link` component that renders an inaccessible element',
					element,
					'Please ensure `Link` always renders as <a> or <button>'
				);
			}
		});
	});
</script>

<!-- No whitespace between the arrow and the text, which Svelte would keep as a space. -->
<!-- prettier-ignore -->
<svelte:element
	this={as ?? 'a'}
	bind:this={
		() => element,
		(drawn) => {
			element = drawn;
			// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- svelte-check needs it.
			ref = drawn as LinkElement<As>;
		}
	}
	class={['ParentLink', className, 'Link']}
	aria-label={ariaLabel}
	data-component="PageHeader.ParentLink"
	data-muted={muted ?? true}
	data-inline={inline}
	{...getHiddenDataAttributes(hidden)}
	{href}
	{...rest}
>
	<ArrowLeftIcon /><div>{@render children?.()}</div>
</svelte:element>

<style>
	:where(.Link) {
		color: var(--fgColor-accent);
		text-decoration: none;
		text-underline-offset: 0.05rem;

		/* Reset for button tags */
		&:is(button) {
			display: inline-block;
			padding: 0;
			font-size: inherit;
			white-space: nowrap;
			cursor: pointer;
			user-select: none;
			background-color: transparent;
			border: 0;
			appearance: none;
		}

		&:hover {
			text-decoration: underline;
		}

		/*
			Inline links (inside a text block) should have underline based on accessibility setting set in data-attribute
		*/
		:global([data-a11y-link-underlines='true']) &:where([data-inline='true']) {
			text-decoration: underline;

			&:hover {
				text-decoration: none;
			}
		}

		&:where([data-muted='true']) {
			color: var(--fgColor-muted);

			&:hover {
				color: var(--fgColor-accent);
				text-decoration: none;
			}
		}
	}

	.ParentLink {
		display: flex;
		align-items: center;
		order: var(--context-area-region-order-parent-link);
		gap: var(--stack-gap-condensed);
	}
</style>
