<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Dialog/Dialog.tsx,
	Dialog.module.css and what ScrollableRegion does in it, in github.com/primer/react.

	It is the browser's own modal dialog element, as in Primer's Rails version, where Primer React's is a div in
	a Portal with its own code to hold the focus. The browser keeps the page behind it out of reach, and has it
	above everything else on the page.

	It departs from Primer in that:
	- it is drawn where it is written, in no Portal. Those of the overlays in it are drawn inside of it.
	- Tab goes on from its last control to the browser's own, where Primer's goes back to the first.
	- the focus is in it even where the button to focus is disabled, or there is nothing to focus. In Primer's
	  it stays on the page behind (primer/react issue 9530).
	- Tab goes on from the footer's button that has the focus as it opens (known to Primer: pull request 9188),
	  and the focus goes back to the button of the footer that opened another (known to Primer: 9180).
	- one in another that opens with it is above it, where Primer's is under it (issue 9533).
	- a dialog opened from a menu gives the focus back to the menu's button. In Primer's the focus is lost.
	- a press on the backdrop leaves one with a form in it open, as Primer's guidelines and Rails version have it
	  (issue 9531).
	- one at the left or the right is there in right-to-left text too, where Primer's is at the other (issue 9526).
	- one at a side that is in the middle of a narrow window is never higher than the window (issue 9524).
	- one with `align` keeps off the other edge of the window as well (issue 9525).
	- it has an outline in forced colors, where it has no shadow (issue 9527).
	- its footer scrolls sideways only where there is no room for its buttons in lines. Primer's also does where
	  there is little in the body (issue 9529).
	- an Escape that ends what an input method is composing leaves it open (known to Primer: pull request 9120).
	- its attributes are drawn (known to Primer: issue 8952), and it is described only by a subtitle that is there.
	- the page behind stays as it is: see lockScroll.ts.
	- its returnFocusRef and initialFocusRef are the elements themselves, where React's refs hold them.
	- its ref is a bindable prop, where React forwards a ref.
	- its title and subtitle are strings or snippets, and its `header`, `body` and `footer` are snippets. Primer's
	  takes them as `renderHeader` and so on, or finds a Dialog.Header and so on among its children.
	- its classes are Dialog, HeaderInner and so on, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A window over the page that asks the user for something, or tells them something, before they go on. It is
	open for as long as it is drawn, so draw it in an `if` block, and take it off the page in `onClose`.

	```svelte
	<Button onclick={() => (isOpen = true)}>Rename</Button>
	{#if isOpen}
		<Dialog
			title="Rename the branch"
			onClose={() => (isOpen = false)}
			footerButtons={[{ content: 'Rename', buttonType: 'primary', onclick: rename }]}
		>
			<TextInput bind:value={name} aria-label="Name" />
		</Dialog>
	{/if}
	```

	Write it beside what opens it and not in it, where a div can be. What the app shows outside of it, such as
	a message, is out of reach while it is open.
-->
<script lang="ts">
	import { iterateFocusableElements } from '@primer/behaviors/utils';
	import { tick, untrack, type Snippet } from 'svelte';
	import { on } from 'svelte/events';
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { useOnOutsideClick } from '../internal/hooks/useOnOutsideClick.svelte.js';
	import { useOverflow } from '../internal/hooks/useOverflow.svelte.js';
	import { isComposing } from '../internal/utils/isComposing.js';
	import { setPortalContext } from '../Portal/PortalContext.js';
	import { registerPortalRoot } from '../Portal/portalRoot.js';
	import DialogBody from './DialogBody.svelte';
	import DialogButtons from './DialogButtons.svelte';
	import DialogCloseButton from './DialogCloseButton.svelte';
	import { setDialogContext } from './DialogContext.js';
	import DialogFooter from './DialogFooter.svelte';
	import DialogHeader from './DialogHeader.svelte';
	import DialogSubtitle from './DialogSubtitle.svelte';
	import DialogTitle from './DialogTitle.svelte';
	import { lockScroll } from './lockScroll.js';
	import type { DialogProps } from './types.js';

	let {
		title = 'Dialog',
		subtitle,
		header,
		body,
		footer,
		footerButtons,
		onClose,
		role = 'dialog',
		width = 'xlarge',
		height = 'auto',
		position = { narrow: 'center', regular: 'center' },
		align,
		returnFocusRef,
		initialFocusRef,
		'aria-label': label,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		class: className,
		style,
		children,
		ref = $bindable(),
		...rest
	}: DialogProps = $props();

	const id = $props.id();
	let ownTitleId = $state<string>();
	let subtitleId = $state<string>();

	setDialogContext({
		titleId: `${id}-title`,
		subtitleId: `${id}-subtitle`,
		setTitle: (drawn) => (ownTitleId = drawn),
		setSubtitle: (drawn) => (subtitleId = drawn),
		close: (gesture) => onClose(gesture)
	});

	// The page's own portals are out of reach, under the dialog.
	setPortalContext({ portalContainerName: id });

	const names = $derived({
		'aria-labelledby': labelledBy ?? (label ? undefined : (ownTitleId ?? `${id}-title`)),
		'aria-label': labelledBy ? undefined : label
	});

	const sizes = ['small', 'medium', 'large', 'xlarge'];
	const isNamedSize = $derived(typeof width === 'string' && sizes.includes(width));

	const positions = $derived(typeof position === 'string' ? { regular: position } : position);

	useOnEscapePress(
		() => true,
		(event) => {
			onClose('escape');
			event.preventDefault();
		}
	);

	/**
	 * Opens the dialog. It is on the first element in it, so that it is open before what is in it looks for a
	 * place or takes the focus, another dialog among it.
	 */
	function open(portals: HTMLElement) {
		const dialog = portals.parentElement as HTMLDialogElement;
		const before = document.activeElement;

		// At the end from now on, as it is read, and reached with Tab.
		dialog.append(portals);
		registerPortalRoot(portals, id);

		const release = lockScroll(document);
		dialog.showModal();

		const isOutside = ({ target, clientX, clientY }: MouseEvent) => {
			const { left, right, top, bottom } = dialog.getBoundingClientRect();
			const isInside = clientX >= left && clientX < right && clientY >= top && clientY < bottom;
			return target === dialog && !isInside;
		};
		let startedOutside = false;
		let isTold = false;

		// The browser would close it with an Escape that ends what an input method is composing.
		on(dialog, 'keydown', (event) => {
			if (event.key === 'Escape' && isComposing(event)) event.preventDefault();
		});
		on(dialog, 'mousedown', (event) => (startedOutside = isOutside(event)));
		on(dialog, 'click', (event) => {
			if (startedOutside && isOutside(event) && !dialog.querySelector('form')) onClose('escape');
		});
		// What a device has for Escape, such as a gesture. That of a file input comes up to here too.
		on(dialog, 'cancel', (event) => {
			if (event.target !== dialog) return;
			event.preventDefault();
			isTold = !event.defaultPrevented;
			onClose('escape');
		});
		// Something else has closed it: a form with the method `dialog`, or a browser that asks only once.
		on(dialog, 'close', () => {
			if (!isTold) onClose('close-button');
			isTold = false;
			void tick().then(() => {
				if (dialog.isConnected && !dialog.open) dialog.showModal();
			});
		});

		return () => {
			release();
			const focused = returnFocusRef ?? before;
			if (focused instanceof HTMLElement) focused.focus();
		};
	}

	let dialog: HTMLDialogElement | null | undefined;

	// A press in it or on its backdrop is not one outside of an overlay that is open under it.
	useOnOutsideClick({
		active: () => true,
		container: () => dialog,
		ignored: () => [],
		onClickOutside: () => {}
	});

	let region = $state<HTMLElement>();
	const overflow = useOverflow(() => region);

	// After what is in it, so that the element is there.
	$effect(() => untrack(() => initialFocusRef?.focus()));

	const hasFooter = $derived(Boolean(footer || footerButtons?.length));
	let buttonLayout = $state<'wrap' | 'scroll'>('wrap');

	// Minimum room needed for body content before forcing footer buttons into horizontal scroll.
	const minBodyHeight = 48;

	$effect(() => {
		if (!hasFooter || !dialog || !region) return;
		const [drawn, content] = [dialog, region];

		const resized = new ResizeObserver(() => {
			// Measured with the buttons in lines, and set back before the browser draws it.
			drawn.dataset.footerButtonLayout = 'wrap';
			const isCut = content.scrollHeight > content.clientHeight;
			buttonLayout = isCut && content.clientHeight < minBodyHeight ? 'scroll' : 'wrap';
			drawn.dataset.footerButtonLayout = buttonLayout;
		});
		resized.observe(drawn);
		return () => resized.disconnect();
	});

	/** Has the arrow keys go from one button of the footer to the next, as Tab does. */
	const moveWithArrows = (buttons: HTMLElement) =>
		on(buttons, 'keydown', (event) => {
			const isSideways = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
			if (!isSideways || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			const forwards = getComputedStyle(buttons).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
			const all = [...iterateFocusableElements(buttons)];
			const at = all.indexOf(event.target as HTMLElement);
			const next = all[at + (event.key === forwards ? 1 : -1)];
			if (!next) return;
			event.preventDefault();
			next.focus();
		});
</script>

{#snippet words(said: string | Snippet)}
	{#if typeof said === 'string'}{said}{:else}{@render said()}{/if}
{/snippet}

<dialog
	data-component="Dialog"
	{...rest}
	{role}
	{...names}
	aria-describedby={[describedBy, subtitleId].filter(Boolean).join(' ') || undefined}
	aria-modal="true"
	data-position-regular={positions.regular}
	data-position-narrow={positions.narrow}
	data-align={align}
	data-width={isNamedSize ? width : undefined}
	data-height={height}
	data-has-footer={hasFooter ? '' : undefined}
	data-footer-button-layout={hasFooter ? buttonLayout : undefined}
	class={[className, 'Dialog']}
	{style}
	style:--dialog-width={isNamedSize ? undefined : typeof width === 'number' ? `${width}px` : width}
	bind:this={
		() => dialog,
		(drawn) => {
			dialog = drawn;
			ref = drawn;
		}
	}
>
	<div class="DialogPortals" {@attach (portals: HTMLElement) => untrack(() => open(portals))}></div>
	{#if header}
		{@render header()}
	{:else}
		<DialogHeader>
			<div class="HeaderInner">
				<div class="HeaderContent">
					<DialogTitle>{@render words(title)}</DialogTitle>
					{#if subtitle}<DialogSubtitle>{@render words(subtitle)}</DialogSubtitle>{/if}
				</div>
				<DialogCloseButton />
			</div>
		</DialogHeader>
	{/if}
	<div
		class="ScrollableRegion DialogOverflowWrapper"
		data-component="ScrollableRegion"
		{...overflow.current ? { ...names, role: 'region', tabindex: 0 } : {}}
		bind:this={region}
	>
		{#if body}
			{@render body()}
		{:else}
			<DialogBody>{@render children?.()}</DialogBody>
		{/if}
	</div>
	{#if footer}
		{@render footer()}
	{:else if footerButtons?.length}
		<DialogFooter {@attach moveWithArrows}>
			<DialogButtons buttons={footerButtons} />
		</DialogFooter>
	{/if}
</dialog>

<style>
	/* The --prc-dialog-scrollgutter property is used only on the html element to
	 * simulate scrollbar-gutter:stable. This property is not and should not
	 * be used elsewhere in the DOM. There is a performance penalty to
	 * setting inherited properties which can cause a large style recalc to
	 * occur, so it benefits us to prevent inheritance for this property.
	 * See https://web.dev/blog/at-property-performance
	 */
	@property --prc-dialog-scrollgutter {
		initial-value: 0;
		inherits: false;
		syntax: '<length>';
	}

	@keyframes dialog-backdrop-appear {
		0% {
			opacity: 0;
		}

		100% {
			opacity: 1;
		}
	}

	@keyframes Overlay--motion-scaleFade {
		0% {
			opacity: 0;
			transform: scale(0.5);
		}

		100% {
			opacity: 1;
			transform: scale(1);
		}
	}

	@keyframes Overlay--motion-slideUp {
		from {
			transform: translateY(100%);
		}
	}

	@keyframes Overlay--motion-slideInRight {
		from {
			transform: translateX(-100%);
		}
	}

	@keyframes Overlay--motion-slideInLeft {
		from {
			transform: translateX(100%);
		}
	}

	/* Used to determine whether there should be a border between the body and footer */
	@keyframes detect-scroll {
		from,
		to {
			--can-scroll: 1;
		}
	}

	.Dialog {
		/* What the browser has for a dialog, or a reset for each element, and what the text around it has.
		 * The browser has it fixed in the middle of the window, as high as what is in it. */
		padding: 0;
		margin: auto;
		overflow: visible;
		font-weight: var(--base-text-weight-normal);
		color: var(--fgColor-default);
		text-align: start;
		white-space: normal;
		border: 0;

		/* stylelint-disable-next-line primer/responsive-widths */
		width: var(--dialog-width, 640px);
		min-width: 296px;
		max-width: calc(100dvw - 64px);
		max-height: calc(100dvh - 64px);
		flex-direction: column;
		background-color: var(--overlay-bgColor);
		border-radius: var(--borderRadius-large);
		box-shadow: var(--shadow-floating-small);

		/* It isn't on the page until it is open. */
		&[open] {
			display: flex;
		}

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

		&::backdrop {
			background-color: var(--overlay-backdrop-bgColor);
			animation: dialog-backdrop-appear 200ms cubic-bezier(0.33, 1, 0.68, 1);
		}

		&:where([data-width='small']) {
			width: 296px;
		}

		&:where([data-width='medium']) {
			width: 320px;
		}

		&:where([data-width='large']) {
			/* stylelint-disable-next-line primer/responsive-widths */
			width: 480px;
		}

		&:where([data-height='small']) {
			height: 480px;
		}

		&:where([data-height='large']) {
			height: 640px;
		}

		@media screen and (prefers-reduced-motion: no-preference) {
			animation: Overlay--motion-scaleFade 0.2s cubic-bezier(0.33, 1, 0.68, 1) 1ms 1 normal none
				running;
		}

		/* align only applies when regular position is center (or absent). */
		&:where(:not([data-position-regular='left']):not([data-position-regular='right'])) {
			&[data-align='top'] {
				max-height: calc(100dvh - 64px - 32px);
				margin-top: var(--base-size-64);
			}

			&[data-align='bottom'] {
				max-height: calc(100dvh - 64px - 32px);
				margin-bottom: var(--base-size-64);
			}
		}

		&[data-position-regular='left'] {
			height: 100dvh;
			max-height: unset;
			margin: 0 auto 0 0;
			border-top-left-radius: 0;
			border-bottom-left-radius: 0;

			@media screen and (prefers-reduced-motion: no-preference) {
				animation: Overlay--motion-slideInRight 0.25s cubic-bezier(0.33, 1, 0.68, 1) 1ms 1 normal
					none running;
			}
		}

		&[data-position-regular='right'] {
			height: 100dvh;
			max-height: unset;
			margin: 0 0 0 auto;
			border-top-right-radius: 0;
			border-bottom-right-radius: 0;

			@media screen and (prefers-reduced-motion: no-preference) {
				animation: Overlay--motion-slideInLeft 0.25s cubic-bezier(0.33, 1, 0.68, 1) 0s 1 normal none
					running;
			}
		}

		@media (max-width: 767px) {
			&[data-position-narrow='center'] {
				height: fit-content;
				max-height: calc(100dvh - 64px);
				margin: auto;
				border-radius: var(--borderRadius-large);

				&:where([data-height='small']) {
					height: 480px;
				}

				&:where([data-height='large']) {
					height: 640px;
				}

				@media (max-height: 280px) {
					max-height: calc(100dvh - 12px);
				}

				/* align still applies when narrow position is center */
				&[data-align='top'] {
					max-height: calc(100dvh - 64px - 32px);
					margin-top: var(--base-size-64);
				}

				&[data-align='bottom'] {
					max-height: calc(100dvh - 64px - 32px);
					margin-bottom: var(--base-size-64);
				}

				@media screen and (prefers-reduced-motion: no-preference) {
					animation: Overlay--motion-scaleFade 0.2s cubic-bezier(0.33, 1, 0.68, 1) 1ms 1 normal none
						running;
				}
			}

			@media (max-height: 280px) {
				max-width: calc(100dvw - 12px);
				max-height: calc(100dvh - 12px);
			}

			&[data-position-narrow='bottom'] {
				width: 100dvw;
				max-width: 100dvw;
				height: fit-content;
				max-height: calc(100dvh - 64px);
				margin: auto auto 0;
				border-radius: var(--borderRadius-large);
				border-bottom-right-radius: 0;
				border-bottom-left-radius: 0;

				@media screen and (prefers-reduced-motion: no-preference) {
					animation: Overlay--motion-slideUp 0.25s cubic-bezier(0.33, 1, 0.68, 1) 1ms 1 normal none
						running;
				}
			}

			&[data-position-narrow='fullscreen'] {
				width: 100%;
				max-width: 100dvw;
				height: 100%;
				max-height: 100dvh;
				margin: 0;
				border-radius: unset;

				@media screen and (prefers-reduced-motion: no-preference) {
					animation: Overlay--motion-scaleFade 0.2s cubic-bezier(0.33, 1, 0.68, 1) 1ms 1 normal none
						running;
				}
			}
		}
	}

	:global(html[data-dialog-scroll-gutter]) {
		/* stylelint-disable-next-line primer/spacing */
		padding-right: var(--prc-dialog-scrollgutter) !important;
	}

	/*
	 * PERFORMANCE OPTIMIZATION: Direct attribute - O(1) lookup
	 */
	:global([data-dialog-scroll-disabled]) {
		overflow: hidden !important;
	}

	/* At the corner of the window and as wide, for the place and the room of the overlays in it, and above
	 * the header and footer. */
	.DialogPortals {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 1;
		width: 100%;
	}

	.ScrollableRegion {
		/* When setting overflow, we also set `position: relative` to avoid
		*  `position: absolute` items breaking out of the container and causing
		*  scrollbars on the page. This can occur with common classes like `sr-only`
		*  and can cause difficult to track down layout issues */
		position: relative;
		overflow: auto;
	}

	.DialogOverflowWrapper {
		flex-grow: 1;
	}

	/*
	Add a border between the body and footer if:
	- the dialog has a footer
	- the dialog has a body that can scroll
	- the browser supports the `animation-timeline` property and its `scroll()` function
	*/
	.Dialog[data-has-footer] {
		--can-scroll: 0;

		.DialogOverflowWrapper {
			/* If the browser does not support the `animation-timeline` property, always show a border */
			border-bottom: var(--borderWidth-default) solid var(--borderColor-default);
			animation: detect-scroll;
			animation-timeline: scroll(self);

			@supports (animation-timeline: scroll(self)) {
				border-bottom: calc(var(--borderWidth-thin) * var(--can-scroll)) solid
					var(--borderColor-default);
			}
		}
	}

	.HeaderInner {
		display: flex;
	}

	.HeaderContent {
		display: flex;
		padding-inline: var(--base-size-8);
		padding-block: var(--base-size-6);
		flex-direction: column;
		flex-grow: 1;
	}
</style>
