<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/AnchoredOverlay/AnchoredOverlay.tsx and AnchoredOverlay.module.css, in
	github.com/primer/react.

	It leaves out:
	- `preventOverflow`, which does nothing in Primer's. An overlay is never wider than the viewport.
	- CSS anchor positioning, which is behind a feature flag in Primer, with `renderAs` and
	  `cssAnchorPositioningSettings`, which do nothing without it.
	- a `containerRef` in `focusTrapSettings` or `focusZoneSettings`, which has them somewhere else.

	It departs from Primer in that:
	- its `open` can be bound with `bind:open`. It opens and closes also where the app gives an `open`
	  without binding it, until the app gives another. A binding that refuses keeps it as it is. In
	  Primer's, the app says so by leaving its `open` alone.
	- it is placed as said in useAnchoredPosition.svelte.ts, and drawn as in Overlay.svelte.
	- its close button is at the end of the first line, on the left in right-to-left text. Primer's is
	  on the right there too (primer/react issue 9360). It doesn't need an `onClose`, as the overlay
	  closes by itself.
	- `initialFocusRef` in `overlayProps` is focused as the overlay opens. Primer's goes to its first
	  element, and will to this one with its pull request 9208.
	- its close button is drawn only on the narrow screens that show it. Primer's is there but hidden on
	  wider ones, where it is the one tab stop of the overlay, which then never gets the focus (issue
	  9358).
	- a click on the anchor closes it too where the app gives an `ignoreClickRefs` in `overlayProps`. In
	  Primer's these replace the anchor, whose click then closes it and opens it again (issue 9359).
	- an anchor that is `aria-disabled`, as a loading Button is, doesn't open it. In Primer a key does,
	  and a click if it isn't a Button that loads (issue 8971).
	- renderAnchor is a snippet. Its anchorRef, and the refs in its settings, are the elements
	  themselves, where React's refs hold them.
	- its ref is a bindable prop, where Primer's is in `overlayProps`.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	An overlay beside the button that opens it, for a menu or a dialog of your own. It takes the focus
	as it opens, and hands it back to the button as it closes.

	```svelte
	<AnchoredOverlay bind:open overlayProps={{ role: 'dialog', 'aria-label': 'Filters' }}>
		{#snippet renderAnchor(anchor)}<Button {...anchor}>Filter</Button>{/snippet}
		…
	</AnchoredOverlay>
	```
-->
<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import IconButton from '../Button/IconButton.svelte';
	import { useAnchoredPosition } from '../internal/hooks/useAnchoredPosition.svelte.js';
	import { attachRef } from '../internal/utils/attachRef.js';
	import { XIcon } from '../octicons/index.js';
	import Overlay from '../Overlay/Overlay.svelte';
	import OverlayFocus from './OverlayFocus.svelte';
	import type { AnchorAttributes, AnchoredOverlayProps } from './types.js';

	let {
		open = $bindable(),
		onOpen,
		onClose,
		renderAnchor,
		anchorRef = $bindable(),
		anchorId,
		side,
		align,
		anchorOffset,
		alignmentOffset,
		displayInViewport,
		pinPosition,
		onPositionChange,
		variant,
		displayCloseButton = true,
		closeButtonProps,
		overlayProps,
		focusTrapSettings,
		focusZoneSettings,
		width,
		height,
		class: className,
		children,
		ref = $bindable()
	}: AnchoredOverlayProps = $props();

	const generatedId = $props.id();

	// Kept here as well, as an `open` that isn't bound is lost once the app spreads new props.
	let lastOpen = $state(false);
	const isOpen = $derived(open ?? lastOpen);

	function setOpen(next: boolean) {
		lastOpen = next;
		open = next;
	}

	type CloseGesture = Parameters<NonNullable<typeof onClose>>[0];
	function close(gesture: CloseGesture) {
		setOpen(false);
		onClose?.(gesture);
	}

	// Apart from the props, which Svelte drops when they aren't bound and the app spreads new ones.
	let drawnAnchor = $state.raw<HTMLElement | null>(null);
	let overlay = $state.raw<HTMLDivElement | null>();
	const anchor = $derived(renderAnchor ? drawnAnchor : anchorRef);

	const attachedAnchor = attachRef<HTMLElement>((drawn) => {
		drawnAnchor = drawn;
		anchorRef = drawn;
	});

	const anchorAttributes: AnchorAttributes = $derived({
		id: anchorId ?? generatedId,
		'aria-haspopup': 'true',
		'aria-expanded': isOpen,
		tabindex: 0,
		onclick: handleAnchorClick,
		onkeydown: handleAnchorKeydown,
		...attachedAnchor
	});

	const isDisabled = () => drawnAnchor?.getAttribute('aria-disabled') === 'true';

	function handleAnchorClick(event: MouseEvent) {
		if (event.defaultPrevented || event.button !== 0) return;
		if (isOpen) {
			close('anchor-click');
		} else if (!isDisabled()) {
			setOpen(true);
			onOpen?.('anchor-click');
		}
	}

	function handleAnchorKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || isOpen || isDisabled()) return;
		if (!['ArrowDown', 'ArrowUp', ' ', 'Enter'].includes(event.key)) return;
		setOpen(true);
		onOpen?.('anchor-key-press', event);
		event.preventDefault();
	}

	const anchored = useAnchoredPosition({
		get anchor() {
			return anchor;
		},
		get floating() {
			return overlay;
		},
		get side() {
			return side ?? overlayProps?.anchorSide;
		},
		get align() {
			return align;
		},
		get anchorOffset() {
			return anchorOffset;
		},
		get alignmentOffset() {
			return alignmentOffset;
		},
		get displayInViewport() {
			return displayInViewport;
		},
		get pinPosition() {
			return pinPosition;
		},
		onPositionChange: (position) => onPositionChange?.({ position })
	});
	const position = $derived(anchored.position);

	const trap = $derived({
		...focusTrapSettings,
		initialFocusRef: focusTrapSettings?.initialFocusRef ?? overlayProps?.initialFocusRef
	});
	let trapIsFree = $state<boolean>();
	// The focus then goes where the trap has it go, and not to the anchor.
	const trapReturnsFocus = $derived(
		!trap.disabled && !trapIsFree && Boolean(trap.returnFocusRef || trap.restoreFocusOnCleanUp)
	);

	const isFullscreen = $derived(variant?.narrow === 'fullscreen');
	// The width at which Overlay covers the screen.
	const narrow = new MediaQuery('(max-width: calc(48rem - 0.02px))');
	const closeName = $derived(
		closeButtonProps?.['aria-labelledby']
			? { 'aria-labelledby': closeButtonProps['aria-labelledby'], 'aria-label': undefined }
			: { 'aria-label': closeButtonProps?.['aria-label'] ?? 'Close', 'aria-labelledby': undefined }
	);
</script>

{#snippet icon()}<XIcon />{/snippet}

{@render renderAnchor?.(anchorAttributes)}

{#if isOpen}
	<Overlay
		onClickOutside={() => close('click-outside')}
		onEscape={() => close('escape')}
		visibility={position ? 'visible' : 'hidden'}
		{height}
		{width}
		top={position?.top ?? 0}
		left={position?.left ?? 0}
		responsiveVariant={isFullscreen ? 'fullscreen' : undefined}
		anchorSide={position?.anchorSide}
		data-component="AnchoredOverlay"
		{...overlayProps}
		returnFocusRef={overlayProps?.returnFocusRef ?? anchor}
		ignoreClickRefs={[anchor, ...(overlayProps?.ignoreClickRefs ?? [])]}
		preventFocusOnClose={trapReturnsFocus || overlayProps?.preventFocusOnClose}
		class={[className, overlayProps?.class]}
		style={[
			overlayProps?.style,
			anchored.pinnedHeight && `min-height:min(${anchored.pinnedHeight}px, 100dvh)`
		]
			.filter(Boolean)
			.join(';')}
		data-anchor-position="false"
		data-side={position?.anchorSide}
		bind:ref={
			() => overlay,
			(drawn) => {
				overlay = drawn;
				ref = drawn;
			}
		}
	>
		{#if isFullscreen && displayCloseButton && narrow.current}
			<div class="ResponsiveCloseButtonContainer">
				<IconButton
					{...closeButtonProps}
					data-component="AnchoredOverlay.CloseButton"
					type="button"
					variant="invisible"
					{icon}
					{...closeName}
					class={[closeButtonProps?.class, 'ResponsiveCloseButton']}
					onclick={() => close('close')}
				/>
			</div>
		{/if}
		{@render children?.()}
		<OverlayFocus
			overlay={position && overlay}
			{trap}
			zone={focusZoneSettings}
			bind:isFree={trapIsFree}
		/>
	</Overlay>
{/if}

<style>
	.ResponsiveCloseButtonContainer {
		position: relative;

		& > :global(.ResponsiveCloseButton) {
			position: absolute;
			inset-block-start: var(--base-size-8);
			inset-inline-end: var(--base-size-8);
		}
	}
</style>
