<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Link/Link.tsx
	and Link.module.css, in github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer in that:
	- as a button, it has the font of what it is in. Primer's then has the browser's own (primer/react
	  issue 9555).
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Link, where Primer's CSS modules give it a hashed name. Its rules keep the
	  specificity of Primer's: Svelte puts its scoping class inside Primer's :where() and :is(), and
	  the page's data-a11y-link-underlines, outside Link, is marked global.
-->
<!--
	@component
	A link, an a unless another element is named, in Primer's accent color.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import { DEV } from 'esm-env';
	import { onMount, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement, LinkProps } from './types.js';

	let {
		as,
		class: className,
		inline,
		muted,
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Primer's, with no effect.
		hoverColor: _hoverColor,
		children,
		ref = $bindable(),
		...rest
	}: LinkProps<As> = $props();

	// Inside Link, the attributes of the element it draws are any element's, whose are of any type.
	const content = $derived(children as Snippet | undefined);

	let element: HTMLElement | null | undefined;

	// Primer checks, in development, the element it drew when it was first drawn.
	onMount(() => {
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
</script>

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
	class={[className, 'Link']}
	data-component="Link"
	data-muted={muted}
	data-inline={inline}
	{...rest}
>
	{@render content?.()}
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
			font-family: inherit;
			font-size: inherit;
			white-space: nowrap;
			cursor: pointer;
			-webkit-user-select: none;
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
</style>
