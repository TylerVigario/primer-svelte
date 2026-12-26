<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Popover/Popover.tsx,
	and .Popover in Popover.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Popover, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A small box with a caret that points at something on the page, to draw attention to it. It holds a
	Popover.Content, and the app opens and closes it with `open`.
-->
<script lang="ts">
	import { setPopoverContext } from './PopoverContext.js';
	import type { PopoverProps } from './types.js';

	let {
		class: className,
		caret = 'top',
		open,
		relative,
		children,
		ref = $bindable(),
		...rest
	}: PopoverProps = $props();

	setPopoverContext({
		get open() {
			return open ?? false;
		},
		get caret() {
			return caret;
		}
	});
</script>

<div
	bind:this={ref}
	{...rest}
	data-component="Popover"
	data-open={open ? '' : undefined}
	data-relative={relative ? '' : undefined}
	data-caret={caret}
	class={[className, 'Popover']}
>
	{@render children?.()}
</div>

<style>
	.Popover {
		position: absolute;
		z-index: 100;
		display: none;

		&:where([data-open]) {
			display: block;
		}

		&:where([data-relative]) {
			position: relative;
		}
	}
</style>
