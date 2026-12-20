<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Text/Text.tsx
	and Text.module.css, in github.com/primer/react.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- a ref to the element drawn.

	It departs from Primer only in that its class is Text, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Text in one of Primer's body sizes and weights.
-->
<script lang="ts">
	import type { TextProps } from './types.js';

	let {
		as = 'span',
		class: className,
		size,
		weight,
		whiteSpace,
		children,
		...rest
	}: TextProps = $props();
</script>

<svelte:element
	this={as}
	class={[className, 'Text']}
	data-component="Text"
	data-size={size}
	data-weight={weight}
	data-white-space={whiteSpace}
	{...rest}
>
	{@render children?.()}
</svelte:element>

<style>
	.Text {
		&:where([data-size='small']) {
			font-size: var(--text-body-size-small);
			line-height: var(--text-body-lineHeight-small);
		}

		&:where([data-size='medium']) {
			font-size: var(--text-body-size-medium);
			line-height: var(--text-body-lineHeight-medium);
		}

		&:where([data-size='large']) {
			font-size: var(--text-body-size-large);
			line-height: var(--text-body-lineHeight-large);
		}

		&:where([data-weight='light']) {
			font-weight: var(--base-text-weight-light);
		}

		&:where([data-weight='normal']) {
			font-weight: var(--base-text-weight-normal);
		}

		&:where([data-weight='medium']) {
			font-weight: var(--base-text-weight-medium);
		}

		&:where([data-weight='semibold']) {
			font-weight: var(--base-text-weight-semibold);
		}

		&:where([data-white-space='pre']) {
			white-space: pre;
		}

		&:where([data-white-space='normal']) {
			white-space: normal;
		}

		&:where([data-white-space='nowrap']) {
			white-space: nowrap;
		}

		&:where([data-white-space='pre-wrap']) {
			white-space: pre-wrap;
		}

		&:where([data-white-space='pre-line']) {
			white-space: pre-line;
		}
	}
</style>
