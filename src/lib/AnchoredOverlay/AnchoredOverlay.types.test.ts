// @primer/react 38.50.0's type test (packages/react/src/AnchoredOverlay/AnchoredOverlay.types.test.tsx)
// is that an IconButton takes the attributes of an anchor. The rest is what the port's types say, as
// calls that svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals, Snippet } from 'svelte';
import IconButton from '../Button/IconButton.svelte';
import AnchoredOverlay from './AnchoredOverlay.svelte';
import type { AnchorAttributes, AnchoredOverlayProps } from './types.js';

declare const internal: ComponentInternals;
declare const icon: Snippet;
declare const anchor: AnchorAttributes;
declare const renderAnchor: Snippet<[anchor: AnchorAttributes]>;
declare const button: HTMLButtonElement | undefined;
declare const div: HTMLDivElement;

type PositionChange = Parameters<NonNullable<AnchoredOverlayProps['onPositionChange']>>[0];

export function itemWithIconElements() {
	return IconButton(internal, { ...anchor, icon, 'aria-label': 'Info' });
}

export function shouldAskForAnAnchor() {
	return [
		AnchoredOverlay(internal, { renderAnchor }),
		AnchoredOverlay(internal, { renderAnchor, anchorRef: button }),
		AnchoredOverlay(internal, { anchorRef: button }),
		AnchoredOverlay(internal, { renderAnchor: null, anchorRef: button }),
		// @ts-expect-error one of the two is needed
		AnchoredOverlay(internal, { open: true }),
		// @ts-expect-error without a renderAnchor, the anchorRef is
		AnchoredOverlay(internal, { renderAnchor: null })
	];
}

export function shouldCheckItsPlace() {
	return [
		AnchoredOverlay(internal, { renderAnchor, side: 'inside-center', align: 'end' }),
		// @ts-expect-error a side says whether it is inside or outside
		AnchoredOverlay(internal, { renderAnchor, side: 'top' }),
		// @ts-expect-error left is the start or the end
		AnchoredOverlay(internal, { renderAnchor, align: 'left' }),
		// @ts-expect-error an overlay covers only a narrow screen
		AnchoredOverlay(internal, { renderAnchor, variant: { regular: 'fullscreen' } })
	];
}

export function shouldGiveHowItOpenedAndClosed() {
	return AnchoredOverlay(internal, {
		renderAnchor,
		onOpen: (gesture, event) => {
			gesture satisfies 'anchor-click' | 'anchor-key-press';
			event satisfies KeyboardEvent | undefined;
		},
		onClose: (gesture) => {
			gesture satisfies 'anchor-click' | 'click-outside' | 'escape' | 'close';
		},
		onPositionChange: ({ position }: PositionChange) => {
			position satisfies { top: number; left: number; anchorSide: string; anchorAlign: string };
		}
	});
}

export function shouldNotAcceptWhatDoesNothingInPrimer() {
	return [
		// @ts-expect-error preventOverflow does nothing in Primer's
		AnchoredOverlay(internal, { renderAnchor, preventOverflow: false }),
		// @ts-expect-error renderAs does nothing without a feature flag
		AnchoredOverlay(internal, { renderAnchor, renderAs: 'popover' })
	];
}

export function shouldNotAcceptInOverlayPropsWhatItHasItself() {
	return [
		AnchoredOverlay(internal, {
			renderAnchor,
			overlayProps: { role: 'dialog', maxHeight: 'small' }
		}),
		// @ts-expect-error the width is a prop of its own
		AnchoredOverlay(internal, { renderAnchor, overlayProps: { width: 'small' } }),
		// @ts-expect-error the ref is a prop of its own
		AnchoredOverlay(internal, { renderAnchor, overlayProps: { ref: div } })
	];
}

export function shouldCheckItsRef() {
	return [
		AnchoredOverlay(internal, { renderAnchor, ref: div }),
		// @ts-expect-error it draws a div
		AnchoredOverlay(internal, { renderAnchor, ref: button })
	];
}
