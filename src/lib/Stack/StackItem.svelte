<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): StackItem in
	packages/react/src/Stack/Stack.tsx, and Stack.module.css, in github.com/primer/react, with the
	viewport ranges from @primer/primitives' functional/size/viewport.css written out where they are
	used, as Primer's build writes them.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that its ref is a bindable prop, where React forwards a ref, and
	its class is StackItem, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	class, which makes each rule one class more specific.
-->
<!--
	@component
	An item in a Stack that can grow to fill the space left, or keep its size.
-->
<script lang="ts" generics="As extends keyof HTMLElementTagNameMap = 'div'">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import type { StackItemProps } from './types.js';

	let {
		as,
		children,
		grow,
		shrink,
		class: className,
		ref = $bindable(),
		...rest
	}: StackItemProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag: keyof HTMLElementTagNameMap = $derived(as ?? 'div');
</script>

<svelte:element
	this={tag}
	bind:this={() => ref, (drawn) => (ref = drawn as typeof ref)}
	{...rest}
	data-component="StackItem"
	class={[className, 'StackItem']}
	{...getResponsiveAttributes('grow', grow)}
	{...getResponsiveAttributes('shrink', shrink)}
>
	{@render children?.()}
</svelte:element>

<style>
	.StackItem {
		flex: 0 1 auto;
		min-inline-size: 0;

		&[data-shrink='false'],
		&[data-shrink-narrow='false'] {
			flex-shrink: 0;
		}

		&[data-grow='true'],
		&[data-grow-narrow='true'] {
			flex-grow: 1;
		}

		@media (min-width: 48rem) {
			&[data-grow-regular='true'] {
				flex-grow: 1;
			}

			&[data-grow-regular='false'] {
				flex-grow: 0;
			}

			&[data-shrink-regular='true'] {
				flex-shrink: 1;
			}

			&[data-shrink-regular='false'] {
				flex-shrink: 0;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-grow-wide='true'] {
				flex-grow: 1;
			}

			&[data-grow-wide='false'] {
				flex-grow: 0;
			}

			&[data-shrink-wide='true'] {
				flex-shrink: 1;
			}

			&[data-shrink-wide='false'] {
				flex-shrink: 0;
			}
		}
	}
</style>
