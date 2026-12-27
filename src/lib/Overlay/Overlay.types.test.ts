// @primer/react 38.50.0's type tests (packages/react/src/Overlay/Overlay.types.test.tsx), case by case,
// as calls of the port's Overlay, which svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import Overlay from './Overlay.svelte';

declare const internal: ComponentInternals;
declare const element: HTMLElement | undefined;
declare const div: HTMLDivElement;
declare const anchor: HTMLAnchorElement;

const needed = { returnFocusRef: element, onClickOutside: () => {}, onEscape: () => {} };

export function shouldAcceptCallWithNoProps() {
	return Overlay(internal, needed);
}

export function shouldAcceptCallWithDOMProps() {
	return Overlay(internal, { ...needed, onmousedown: () => {} });
}

export function shouldNotAcceptCallWithDOMPropsThatDontMatchElement() {
	// @ts-expect-error href should not be allowed on a <div>
	return Overlay(internal, { ...needed, href: '//primer.style/' });
}

export function shouldAcceptCallWithAsAndDOMProps() {
	return Overlay(internal, { ...needed, as: 'a', href: '//primer.style/' });
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return Overlay(internal, { ...needed, backgroundColor: 'olivedrab' });
}

export function shouldAcceptPreventFocusOnClose() {
	return Overlay(internal, { ...needed, preventFocusOnClose: true });
}

export function shouldNotAcceptInvalidPreventFocusOnClose() {
	// @ts-expect-error preventFocusOnClose must be a boolean
	return Overlay(internal, { ...needed, preventFocusOnClose: 'true' });
}

// Beyond Primer's tests.

export function shouldAskForWhatClosesIt() {
	return [
		// @ts-expect-error returnFocusRef is needed
		Overlay(internal, { onClickOutside: () => {}, onEscape: () => {} }),
		// @ts-expect-error onClickOutside is needed
		Overlay(internal, { returnFocusRef: element, onEscape: () => {} }),
		// @ts-expect-error onEscape is needed
		Overlay(internal, { returnFocusRef: element, onClickOutside: () => {} })
	];
}

export function shouldNotAcceptWhatDoesNothingInPrimer() {
	// @ts-expect-error preventOverflow does nothing in Primer's
	return Overlay(internal, { ...needed, preventOverflow: false });
}

export function shouldCheckItsSizes() {
	return [
		Overlay(internal, { ...needed, width: 'xxlarge', height: 'initial' }),
		// @ts-expect-error xsmall is only a height
		Overlay(internal, { ...needed, width: 'xsmall' }),
		// @ts-expect-error a maximum is a size
		Overlay(internal, { ...needed, maxWidth: 'auto' }),
		// @ts-expect-error a maximum is a size
		Overlay(internal, { ...needed, maxHeight: 'initial' })
	];
}

export function shouldCheckItsRef() {
	return [
		Overlay(internal, { ...needed, ref: div }),
		Overlay(internal, { ...needed, as: 'a', ref: anchor }),
		// @ts-expect-error it draws a div
		Overlay(internal, { ...needed, ref: anchor })
	];
}
