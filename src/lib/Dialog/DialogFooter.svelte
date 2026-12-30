<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Footer in packages/react/src/Dialog/Dialog.tsx, and
	.Footer in Dialog.module.css, in github.com/primer/react.

	It leaves out `as`, which Primer's types have and which does nothing.

	It departs from Primer in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Footer, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping class,
	  which makes its rule one class more specific.
-->
<!--
	@component
	What is at the bottom of a Dialog, given as its `footer`, for what `footerButtons` can't say.
-->
<script lang="ts">
	import type { DialogFooterProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: DialogFooterProps = $props();
</script>

<div {...rest} class={[className, 'Footer']} data-component="Dialog.Footer" bind:this={ref}>
	{@render children?.()}
</div>

<style>
	.Footer {
		z-index: 1;
		display: flex;
		flex-flow: wrap;
		justify-content: flex-end;
		padding: var(--base-size-16);
		gap: var(--base-size-8);
		flex-shrink: 0;

		:global(.Dialog[data-footer-button-layout='scroll']) & {
			flex-wrap: nowrap;
			overflow-x: scroll;
			justify-content: unset;
		}
	}
</style>
