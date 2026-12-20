<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): StackItem in
	packages/react/src/Stack/Stack.tsx, and Stack.module.css, in github.com/primer/react, with the
	viewport ranges from @primer/primitives' functional/size/viewport.css written out where they are
	used, as Primer's build writes them.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- a ref to the element drawn.

	It departs from Primer only in that its class is StackItem, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	An item in a Stack that can grow to fill the space left, or keep its size.
-->
<script lang="ts">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import type { StackItemProps } from './types.js';

	let { as = 'div', children, grow, shrink, class: className, ...rest }: StackItemProps = $props();
</script>

<svelte:element
	this={as}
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
