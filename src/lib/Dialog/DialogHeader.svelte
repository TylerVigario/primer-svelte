<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Header in packages/react/src/Dialog/Dialog.tsx, and
	.Header in Dialog.module.css, in github.com/primer/react.

	It leaves out `as`, which Primer's types have and which does nothing.

	It departs from Primer in that:
	- a word that is longer than its line breaks. In Primer's the close button is then off to the side, out of
	  sight (primer/react issue 9528).
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Header, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping class,
	  which makes its rule one class more specific.
-->
<!--
	@component
	What is at the top of a Dialog, given as its `header`. Have a Dialog.Title in it, and a Dialog.CloseButton.
-->
<script lang="ts">
	import type { DialogHeaderProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: DialogHeaderProps = $props();
</script>

<div {...rest} class={[className, 'Header']} data-component="Dialog.Header" bind:this={ref}>
	{@render children?.()}
</div>

<style>
	.Header {
		z-index: 1;
		max-height: 35vh;
		padding: var(--base-size-8);
		overflow-y: auto;
		overflow-wrap: anywhere;
		/* stylelint-disable-next-line primer/box-shadow */
		box-shadow: 0 1px 0 var(--borderColor-default);
		flex-shrink: 0;
	}
</style>
