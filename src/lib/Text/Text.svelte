<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Text/Text.tsx
	and Text.module.css, in github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that its ref is a bindable prop, where React forwards a ref, and
	its class is Text, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	class, which makes each rule one class more specific.
-->
<!--
	@component
	Text in one of Primer's body sizes and weights.
-->
<script lang="ts" generics="As extends keyof HTMLElementTagNameMap = 'span'">
	import type { TextProps } from './types.js';

	let {
		as,
		class: className,
		size,
		weight,
		whiteSpace,
		children,
		ref = $bindable(),
		...rest
	}: TextProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag: keyof HTMLElementTagNameMap = $derived(as ?? 'span');
</script>

<svelte:element
	this={tag}
	bind:this={() => ref, (drawn) => (ref = drawn as typeof ref)}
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
