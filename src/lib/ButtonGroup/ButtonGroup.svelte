<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ButtonGroup/ButtonGroup.tsx and ButtonGroup.module.css, in github.com/primer/react.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- the div around each button, Item, as a Svelte component can't wrap its children one by one. What
	  Primer's stylesheet has for an Item is for the button here, or for what is around it.
	- the rule for a last Item that is empty, which was for the tooltips Primer had before.

	It departs from Primer in that:
	- in right-to-left text, the group's own corners are the round ones, and the left arrow key goes to
	  the button on the left. Primer rounds corners inside the group there (primer/react issue 9347), and
	  its arrow keys go the other way (issue 9349).
	- a button that isn't drawn, as in `{#if}`, leaves the others as they are. In Primer, one left out at
	  the end rounds the corners of every button, and one left out between two has those overlap by a
	  pixel more (issue 9348).
	- the focus ring of a button is whole. In Primer the button after it covers part of its edge (issue
	  9350).
	- buttons whose text wraps, in a group too narrow for it, share its width slightly differently, by a
	  few pixels, without an Item around each.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is ButtonGroup, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Joins buttons in one row. With the role `toolbar`, they are one tab stop, and the arrow keys go from
	one to the next.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import { FocusKeys } from '@primer/behaviors';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { startFocusZone } from '../internal/utils/focusZone.js';
	import type { ButtonGroupProps } from './types.js';

	let {
		as,
		children,
		class: className,
		role,
		ref = $bindable(),
		...rest
	}: ButtonGroupProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived((as ?? 'div') as keyof HTMLElementTagNameMap);

	const isToolbar = $derived(role === 'toolbar');

	const toolbar = (element: HTMLElement) =>
		startFocusZone(element, { bindKeys: FocusKeys.ArrowHorizontal, focusOutBehavior: 'wrap' });
</script>

<svelte:element
	this={tag}
	bind:this={() => ref, (drawn) => (ref = drawn as typeof ref)}
	{role}
	{...rest}
	data-component="ButtonGroup"
	class={[className, 'ButtonGroup']}
	{@attach isToolbar && toolbar}
>
	{@render children?.()}
</svelte:element>

<style>
	/* A button's tooltip is beside it, and is no part of the row. Nor is any other popover. */
	.ButtonGroup {
		display: inline-flex;
		vertical-align: middle;
		isolation: isolate;

		& > :global(:not([popover])) {
			margin-inline-end: -1px;
			position: relative;
			/* At its own height at the top, as a button is in Primer's Item. */
			align-self: start;

			&:focus-within,
			&:active,
			&:hover {
				z-index: 1;
			}
		}

		/* As narrow as its text can wrap to, as Primer's Item is. */
		& > :global([data-label-wrap='true']) {
			min-width: auto;
		}

		/* reset border-radius */
		& > :global(:is(button, a)),
		& > :global(:not([popover]) :is(button, a)) {
			border-radius: 0;
		}

		& > :global(:nth-child(1 of :not([popover])):is(button, a)),
		& > :global(:nth-child(1 of :not([popover])) :is(button, a)) {
			border-start-start-radius: var(--borderRadius-medium);
			border-end-start-radius: var(--borderRadius-medium);
		}

		& > :global(:nth-last-child(1 of :not([popover])):is(button, a)),
		& > :global(:nth-last-child(1 of :not([popover])) :is(button, a)) {
			border-start-end-radius: var(--borderRadius-medium);
			border-end-end-radius: var(--borderRadius-medium);
		}
	}
</style>
