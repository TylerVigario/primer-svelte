<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Title in
	packages/react/src/PageHeader/PageHeader.tsx, and its rules in PageHeader.module.css, with the
	Heading it draws, from packages/react/src/Heading/Heading.tsx and Heading.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- it draws the heading that Primer has Heading draw, with Heading's class, attributes and rule,
	  and its check of the element, so that its stylesheet reaches it: Svelte drops a rule for an
	  element another component draws. Heading's rules for its variants aren't copied, as the Title
	  takes no variant.
	- its class is Title, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes its rules one class more specific. Heading's rule keeps the
	  specificity of Primer's, none: Svelte puts its scoping class inside Primer's :where().
-->
<!--
	@component
	The page's title: a heading, h2 unless another level is named, in the size of its TitleArea.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import { untrack } from 'svelte';
	import { getHiddenDataAttributes } from './hiddenDataAttributes.js';
	import type { PageHeaderTitleProps } from './types.js';

	let {
		children,
		class: className,
		hidden = false,
		as = 'h2',
		ref = $bindable(),
		...rest
	}: PageHeaderTitleProps = $props();

	let element = $state<HTMLElement | null>();

	// Primer's Heading checks, in development, the element it drew when it was first drawn.
	$effect(() => {
		untrack(() => {
			if (DEV && element && !(element instanceof HTMLHeadingElement)) {
				console.warn('This Heading component should be an instanceof of h1-h6');
			}
		});
	});
</script>

<svelte:element
	this={as}
	bind:this={
		() => element,
		(drawn) => {
			element = drawn;
			ref = drawn;
		}
	}
	class={['Title', className, 'Heading']}
	{...rest}
	data-component="PH_Title"
	data-hidden={hidden}
	{...getHiddenDataAttributes(hidden)}
>
	{@render children?.()}
</svelte:element>

<style>
	:where(.Heading) {
		margin: 0;
		font-size: var(--text-title-size-large);
		font-weight: var(--base-text-weight-semibold);
	}

	.Title {
		/* using flex and order to display the title in the title area. */
		display: block;
		order: var(--title-area-region-order-title);
		font-size: inherit;
		font-weight: inherit;
	}

	.Title:where([data-hidden='true']) {
		display: none;
	}
</style>
