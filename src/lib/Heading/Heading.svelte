<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Heading/Heading.tsx and Heading.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that its ref is a bindable prop, where React forwards a ref, and
	its class is Heading, where Primer's CSS modules give it a hashed name. Its rules keep the
	specificity of Primer's, none: Svelte puts its scoping class inside Primer's :where().
-->
<!--
	@component
	A heading, h2 unless another level is named, in Primer's title type.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import { untrack } from 'svelte';
	import type { HeadingProps } from './types.js';

	let {
		as = 'h2',
		class: className,
		variant,
		children,
		ref = $bindable(),
		...rest
	}: HeadingProps = $props();

	let element = $state<HTMLElement | null>();

	// Primer checks, in development, the element it drew when it was first drawn.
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
	class={[className, 'Heading']}
	data-variant={variant}
	data-component="Heading"
	{...rest}
>
	{@render children?.()}
</svelte:element>

<style>
	:where(.Heading) {
		margin: 0;
		font-size: var(--text-title-size-large);
		font-weight: var(--base-text-weight-semibold);

		&:where([data-variant='large']) {
			font: var(--text-title-shorthand-large);
		}

		&:where([data-variant='medium']) {
			font: var(--text-title-shorthand-medium);
		}

		&:where([data-variant='small']) {
			font: var(--text-title-shorthand-small);
		}
	}
</style>
