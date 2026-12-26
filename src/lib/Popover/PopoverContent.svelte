<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): PopoverContent in
	packages/react/src/Popover/Popover.tsx, and .PopoverContent in Popover.module.css, in
	github.com/primer/react.

	It leaves out `overflow`, which Primer's gives its div as an attribute that does nothing. An
	`overflow` in its style does what it says, and cuts the caret off.

	It departs from Primer only in that:
	- it calls onClickOutside only while the popover is open. Primer's calls it with every click on
	  the page.
	- its caret is where its own popover has it. Primer's stylesheet has it wherever any popover
	  around it does, so one inside another can have it on the wrong side.
	- its ignoreClickRefs are the elements themselves, where React's refs hold them.
	- its class is PopoverContent, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes each rule one class more specific. A second class names its
	  caret, which Primer's stylesheet asks the popover for.
-->
<!--
	@component
	What a Popover holds, in the box its caret is on.
-->
<script lang="ts">
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { useOnOutsideClick } from '../internal/hooks/useOnOutsideClick.svelte.js';
	import { getPopoverContext } from './PopoverContext.js';
	import type { PopoverContentProps } from './types.js';

	let {
		class: className,
		width = 'small',
		height = 'fit-content',
		onClickOutside,
		onEscape,
		ignoreClickRefs = [],
		children,
		...rest
	}: PopoverContentProps = $props();

	const popover = getPopoverContext();
	const isOpen = () => popover?.open ?? false;

	let content: HTMLDivElement | undefined;

	useOnOutsideClick({
		active: isOpen,
		container: () => content,
		ignored: () => ignoreClickRefs,
		onClickOutside: (event) => onClickOutside?.(event)
	});

	useOnEscapePress(isOpen, (event) => {
		if (!onEscape) return;
		onEscape(event);
		event.preventDefault();
	});
</script>

<div
	bind:this={content}
	data-component="Popover.Content"
	data-width={width}
	data-height={height}
	class={[className, 'PopoverContent', popover && `caret-${popover.caret}`]}
	{...rest}
>
	{@render children?.()}
</div>

<style>
	.PopoverContent {
		position: relative;
		padding: var(--base-size-24);
		margin-right: auto;
		margin-left: auto;
		background-color: var(--overlay-bgColor);
		border-radius: var(--borderRadius-medium);
		box-shadow: var(--shadow-floating-small);

		/* Carets */
		&::before,
		&::after {
			position: absolute;
			left: 50%;
			display: inline-block;
			content: '';
		}

		&::before {
			top: calc(-1 * var(--base-size-16));
			margin-left: -9px;
			border: var(--base-size-8) solid transparent;
			border-bottom-color: var(--borderColor-default);
		}

		&::after {
			top: -14px;
			margin-left: calc(-1 * var(--base-size-8));
			border: 7px solid transparent;
			border-bottom-color: var(--overlay-bgColor);
		}

		/* Bottom-oriented carets */
		&:where(.caret-bottom, .caret-bottom-right, .caret-bottom-left) {
			&::before,
			&::after {
				top: auto;
				border-bottom-color: transparent;
			}

			&::before {
				bottom: calc(-1 * var(--base-size-16));
				border-top-color: var(--borderColor-default);
			}

			&::after {
				bottom: -14px;
				border-top-color: var(--overlay-bgColor);
			}
		}

		/* Top & Bottom: Right-oriented carets */
		&:where(.caret-top-right, .caret-bottom-right) {
			right: -9px;
			margin-right: 0;

			&::before,
			&::after {
				left: auto;
				margin-left: 0;
			}

			&::before {
				right: 20px;
			}

			&::after {
				right: 21px;
			}
		}

		/* Top & Bottom: Left-oriented carets */
		&:where(.caret-top-left, .caret-bottom-left) {
			left: -9px;
			margin-left: 0;

			&::before,
			&::after {
				left: var(--base-size-24);
				margin-left: 0;
			}

			&::after {
				left: calc(var(--base-size-24) + 1px);
			}
		}

		/* Right- & Left-oriented carets */
		&:where(
			.caret-right,
			.caret-right-top,
			.caret-right-bottom,
			.caret-left,
			.caret-left-top,
			.caret-left-bottom
		) {
			&::before,
			&::after {
				top: 50%;
				left: auto;
				margin-left: 0;
				border-bottom-color: transparent;
			}

			&::before {
				margin-top: calc((var(--base-size-8) + 1px) * -1);
			}

			&::after {
				margin-top: calc(-1 * var(--base-size-8));
			}
		}

		/* Right-oriented carets */
		&:where(.caret-right, .caret-right-top, .caret-right-bottom) {
			&::before {
				right: calc(-1 * var(--base-size-16));
				border-left-color: var(--borderColor-default);
			}

			&::after {
				right: -14px;
				border-left-color: var(--overlay-bgColor);
			}
		}

		/* Left-oriented carets */
		&:where(.caret-left, .caret-left-top, .caret-left-bottom) {
			&::before {
				left: calc(-1 * var(--base-size-16));
				border-right-color: var(--borderColor-default);
			}

			&::after {
				left: -14px;
				border-right-color: var(--overlay-bgColor);
			}
		}

		/* Right & Left: Top-oriented carets */
		&:where(.caret-right-top, .caret-left-top) {
			&::before,
			&::after {
				top: var(--base-size-24);
			}
		}

		/* Right & Left: Bottom-oriented carets */
		&:where(.caret-right-bottom, .caret-left-bottom) {
			&::before,
			&::after {
				top: auto;
			}

			&::before {
				bottom: var(--base-size-16);
			}

			&::after {
				bottom: calc(var(--base-size-16) + 1px);
			}
		}

		&:where([data-width='xsmall']) {
			width: var(--overlay-width-xsmall);
		}

		&:where([data-width='small']) {
			width: var(--overlay-width-small);
		}

		&:where([data-width='medium']) {
			width: var(--overlay-width-medium);
		}

		&:where([data-width='large']) {
			width: var(--overlay-width-large);
		}

		&:where([data-width='xlarge']) {
			width: var(--overlay-width-xlarge);
		}

		&:where([data-width='auto']) {
			width: auto;
		}

		&:where([data-height='small']) {
			height: var(--overlay-height-small);
		}

		&:where([data-height='medium']) {
			height: var(--overlay-height-medium);
		}

		&:where([data-height='large']) {
			height: var(--overlay-height-large);
		}

		&:where([data-height='xlarge']) {
			height: var(--overlay-height-xlarge);
		}

		&:where([data-height='fit-content']) {
			height: fit-content;
		}

		&:where([data-height='auto']) {
			height: auto;
		}
	}
</style>
