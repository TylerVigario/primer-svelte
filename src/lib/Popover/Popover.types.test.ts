// @primer/react 38.50.0's type tests (packages/react/src/Popover/Popover.types.test.tsx), case by
// case, as calls of the port's Popover, which svelte-check checks the way it checks one drawn in
// markup.
import type { ComponentInternals } from 'svelte';
import { Popover } from './index.js';

declare const internal: ComponentInternals;
declare const button: HTMLButtonElement | undefined;
declare const div: HTMLDivElement;
declare const anchor: HTMLAnchorElement;

export function shouldAcceptCallWithNoProps() {
	return Popover(internal, {});
}

export function shouldNotAcceptSystemProps() {
	return [
		// @ts-expect-error system props should not be accepted
		Popover(internal, { backgroundColor: 'palegreen' }),
		// @ts-expect-error system props should not be accepted
		Popover.Content(internal, { backgroundColor: 'paleturquoise' })
	];
}

// Beyond Primer's tests.

export function shouldNotAcceptWhatDoesNothingInPrimer() {
	// @ts-expect-error overflow does nothing in Primer's
	return Popover.Content(internal, { overflow: 'auto' });
}

export function shouldAcceptTheElementsToIgnore() {
	return Popover.Content(internal, { ignoreClickRefs: [button, null] });
}

export function shouldCheckItsRef() {
	return [
		Popover(internal, { ref: div }),
		// @ts-expect-error it draws a div
		Popover(internal, { ref: anchor }),
		// @ts-expect-error Primer's takes no ref
		Popover.Content(internal, { ref: div })
	];
}
