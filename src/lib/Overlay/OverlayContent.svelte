<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): BaseOverlay and what Overlay does in
	packages/react/src/Overlay/Overlay.tsx, Overlay.module.css, and useOverlay and
	useOpenAndCloseFocus in packages/react/src/hooks, in github.com/primer/react.

	It leaves out the styles of an overlay with a `data-variant` or a `data-anchor-position`, which
	Primer's own components give theirs, and `overflow` as an attribute, which does nothing. It leaves
	out what Primer's has for browsers without `100dvh` too, which don't read a nested stylesheet either.

	It departs from Primer only in that:
	- `maxWidth` never makes it wider than the viewport, as `maxHeight` never makes it taller.
	  Primer's then takes the width given, on a narrow screen too.
	- it keeps its outline in forced colors, where it has no shadow, while it has the focus itself.
	- one drawn inside another has its own place. Primer's takes the other's for each side it isn't
	  given.
	- as fullscreen, it covers the screen in a right-to-left page too when it is given a `right`, which
	  moves Primer's off the screen.
	- focus goes back only as it closes. Primer's also sends it back when `preventFocusOnOpen`
	  changes.
	- the height it keeps for `initial` goes with it, where Primer's stays.
	- its class is Overlay, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	What an Overlay draws in its Portal.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import { iterateFocusableElements } from '@primer/behaviors/utils';
	import { untrack, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { useOnOutsideClick } from '../internal/hooks/useOnOutsideClick.svelte.js';
	import { animateOverlay } from './animateOverlay.js';
	import type { OverlayProps } from './types.js';

	let {
		as,
		children,
		class: className,
		role = 'none',
		width = 'auto',
		height = 'auto',
		maxHeight,
		maxWidth,
		visibility = 'visible',
		overflow,
		position,
		top,
		left,
		right,
		bottom,
		responsiveVariant,
		anchorSide,
		ignoreClickRefs = [],
		initialFocusRef,
		returnFocusRef,
		preventFocusOnOpen,
		preventFocusOnClose,
		onClickOutside,
		onEscape,
		style,
		ref = $bindable(),
		...rest
	}: OverlayProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived((as ?? 'div') as keyof HTMLElementTagNameMap);

	// Inside Overlay, the attributes of the element it draws are any element's, whose are of any type.
	const content = $derived(children as Snippet | undefined);

	let overlay: HTMLElement;
	const getRef = () => ref;
	const setRef = (drawn: unknown) => {
		if (drawn) overlay = drawn as HTMLElement;
		ref = drawn as typeof ref;
	};

	useOnOutsideClick({
		active: () => true,
		container: () => overlay,
		ignored: () => ignoreClickRefs,
		onClickOutside: (event) => onClickOutside(event)
	});

	useOnEscapePress(
		() => true,
		(event) => {
			onEscape(event);
			// One overlay closes at a time.
			event.preventDefault();
		}
	);

	// Apart from the props, any of which would run the effects below again as another one changes.
	const movesFocus = $derived(!preventFocusOnOpen);
	const slidesFrom = $derived(visibility === 'hidden' ? undefined : anchorSide);

	$effect(() => {
		if (!movesFocus) return;
		untrack(() => {
			const first = initialFocusRef ?? iterateFocusableElements(overlay).next().value;
			first?.focus();
		});
	});

	$effect(() => () => {
		if (!preventFocusOnClose) returnFocusRef?.focus();
	});

	let initialHeight = $state<number>();
	$effect(() => {
		if (height !== 'initial') return;
		initialHeight = overlay.clientHeight;
		return () => (initialHeight = undefined);
	});

	$effect(() => {
		const animation = animateOverlay(overlay, slidesFrom);
		return () => animation?.cancel();
	});

	const toLength = (value: number | string | undefined) =>
		typeof value === 'number' ? `${value}px` : (value ?? 'auto');

	const attributes = $derived({
		...rest,
		role,
		class: [className, 'Overlay'],
		[`data-width-${width}`]: '',
		[`data-height-${height}`]: '',
		[`data-visibility-${visibility}`]: '',
		...(maxWidth && { [`data-max-width-${maxWidth}`]: '' }),
		...(maxHeight && { [`data-max-height-${maxHeight}`]: '' }),
		...(overflow && { [`data-overflow-${overflow}`]: '' }),
		'data-responsive': responsiveVariant,
		style: [
			// Each of them, as an overlay around this one has its own.
			`--top:${toLength(top)}`,
			`--right:${toLength(right)}`,
			`--bottom:${toLength(bottom)}`,
			`--left:${toLength(left ?? (right === undefined ? 0 : undefined))}`,
			position && `position:${position}`,
			style,
			initialHeight && `height:${initialHeight}px`
		]
			.filter(Boolean)
			.join(';')
	});
</script>

<svelte:element this={tag} bind:this={getRef, setRef} {...attributes}>
	{@render content?.()}
</svelte:element>

<style>
	@keyframes overlay-appear {
		0% {
			opacity: 0;
		}

		100% {
			opacity: 1;
		}
	}

	.Overlay {
		position: absolute;
		top: var(--top);
		right: var(--right);
		bottom: var(--bottom);
		left: var(--left);
		width: auto;
		min-width: 192px;
		max-width: calc(100vw - 2rem);
		height: auto;
		max-height: 100vh;
		overflow: auto;
		background-color: var(--overlay-bgColor);
		border-radius: var(--borderRadius-large);
		box-shadow: var(--shadow-floating-small);

		&:focus {
			outline: none;
		}

		@media (forced-colors: active) {
			/* Support for Windows high contrast https://sarahmhigley.com/writing/whcm-quick-tips */
			&,
			&:focus {
				outline: solid 1px transparent;
			}
		}

		&:where([data-overflow-hidden]) {
			overflow: hidden;
		}

		&:where([data-overflow-scroll]) {
			overflow: scroll;
		}

		&:where([data-overflow-visible]) {
			overflow: visible;
		}

		&:where([data-height-xsmall]) {
			height: 192px;
		}

		&:where([data-height-small]) {
			height: 256px;
		}

		&:where([data-height-medium]) {
			height: 320px;
		}

		&:where([data-height-large]) {
			height: 432px;
		}

		&:where([data-height-xlarge]) {
			height: 600px;
		}

		&:where([data-height-fit-content]) {
			height: fit-content;
		}

		&:where([data-max-height-xsmall]) {
			max-height: min(192px, 100dvh);
		}

		&:where([data-max-height-small]) {
			max-height: min(256px, 100dvh);
		}

		&:where([data-max-height-medium]) {
			max-height: min(320px, 100dvh);
		}

		&:where([data-max-height-large]) {
			max-height: min(432px, 100dvh);
		}

		&:where([data-max-height-xlarge]) {
			max-height: min(600px, 100dvh);
		}

		&:where([data-max-height-fit-content]) {
			max-height: fit-content;
		}

		&:where([data-width-small]) {
			width: 256px;
		}

		&:where([data-width-medium]) {
			width: 320px;
		}

		&:where([data-width-large]) {
			width: 480px;
		}

		&:where([data-width-xlarge]) {
			width: 640px;
		}

		&:where([data-width-xxlarge]) {
			width: 960px;
		}

		&:where([data-max-width-small]) {
			max-width: min(256px, 100vw - 2rem);
		}

		&:where([data-max-width-medium]) {
			max-width: min(320px, 100vw - 2rem);
		}

		&:where([data-max-width-large]) {
			max-width: min(480px, 100vw - 2rem);
		}

		&:where([data-max-width-xlarge]) {
			max-width: min(640px, 100vw - 2rem);
		}

		&:where([data-max-width-xxlarge]) {
			max-width: min(960px, 100vw - 2rem);
		}

		&:where([data-visibility-visible]) {
			visibility: visible;
		}

		&:where([data-visibility-hidden]) {
			visibility: hidden;
		}

		&:where([data-responsive='fullscreen']) {
			@media screen and (max-width: calc(48rem - 0.02px)) {
				position: fixed;
				top: 0;
				right: auto;
				left: 0;
				width: 100vw;
				max-width: none;
				/* Not 100vh, the end of which a phone's toolbar covers in Safari. */
				height: 100dvh;
				max-height: none;
				margin: 0;
				border-radius: unset;
				padding-bottom: env(safe-area-inset-bottom);
			}
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.Overlay {
			animation: overlay-appear 200ms cubic-bezier(0.33, 1, 0.68, 1);
		}
	}
</style>
