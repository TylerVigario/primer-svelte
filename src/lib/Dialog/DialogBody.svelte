<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Body in packages/react/src/Dialog/Dialog.tsx, and
	.Body in Dialog.module.css, in github.com/primer/react.

	It leaves out `as`, which Primer's types have and which does nothing.

	It departs from Primer in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Body, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping class,
	  which makes its rule one class more specific.
-->
<!--
	@component
	What is between a Dialog's header and footer, given as its `body`, for one with attributes of its own.
-->
<script lang="ts">
	import type { DialogBodyProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: DialogBodyProps = $props();
</script>

<div {...rest} class={[className, 'Body']} data-component="Dialog.Body" bind:this={ref}>
	{@render children?.()}
</div>

<style>
	.Body {
		padding: var(--base-size-16);
		overflow: auto;
		flex-grow: 1;
	}
</style>
