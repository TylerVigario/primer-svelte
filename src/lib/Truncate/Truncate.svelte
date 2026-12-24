<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Truncate/Truncate.tsx and Truncate.module.css, in github.com/primer/react.

	It leaves out any component as `as` but Link. Svelte draws an element by its name, and doesn't
	apply a component's stylesheet to what another component draws, so the stylesheet below names
	Link's class beside its own.

	It departs from Primer only in that:
	- inline and expandable do nothing when false, where Primer's stylesheet takes false for true.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Truncate, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Text on one line, cut short with an ellipsis where it is wider than `maxWidth`. The whole of it,
	given as `title`, shows as the browser's tooltip.
-->
<script lang="ts" generics="As extends TruncateAs = 'div'">
	import type { Component, Snippet } from 'svelte';
	import type { TruncateAs, TruncateElement, TruncateProps } from './types.js';

	let {
		as,
		children,
		class: className,
		title,
		inline,
		expandable,
		maxWidth = 125,
		style,
		ref = $bindable(),
		...rest
	}: TruncateProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived((typeof as === 'string' ? as : 'div') as keyof HTMLElementTagNameMap);
	const Link = $derived(
		typeof as === 'function'
			? (as as unknown as Component<Record<string, unknown>, object, 'ref'>)
			: undefined
	);

	// Inside Truncate, the attributes of the element it draws are any element's, whose are of any type.
	const content = $derived(children as Snippet | undefined);

	const attributes = $derived({
		...rest,
		class: [className, 'Truncate'],
		'data-expandable': expandable,
		'data-inline': inline,
		title,
		style: `${style ? `${style};` : ''}--truncate-max-width:${typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth}`
	});

	const getRef = () => ref;
	const setRef = (drawn: unknown) => (ref = drawn as TruncateElement<As>);
</script>

{#if Link}
	<Link {...attributes} {inline} bind:ref={getRef, setRef}>{@render content?.()}</Link>
{:else}
	<svelte:element this={tag} bind:this={getRef, setRef} {...attributes}>
		{@render content?.()}
	</svelte:element>
{/if}

<style>
	.Truncate,
	:global(.Link.Truncate) {
		display: inherit;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: var(--truncate-max-width);

		/* Global, as Svelte would otherwise ask Truncate's own scoping class of a Link too. */
		&:global(:where([data-expandable='true']):hover) {
			max-width: 10000px;
		}

		&:global(:where([data-inline='true'])) {
			display: inline-block;
			vertical-align: top;
		}
	}
</style>
