// @primer/react 38.50.0's type tests (packages/react/src/Details/__tests__/Details.types.test.tsx),
// case by case, as calls of the port's Details, which svelte-check checks the way it checks one
// drawn in markup.
import type { ComponentInternals } from 'svelte';
import { Details } from './index.js';

declare const internal: ComponentInternals;
declare const details: HTMLDetailsElement;
declare const div: HTMLDivElement;

export function shouldAcceptCallWithNoProps() {
	return Details(internal, {});
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return Details(internal, { backgroundColor: 'thistle' });
}

// Beyond Primer's tests.

export function shouldAcceptWhatTheHookTakes() {
	return Details(internal, {
		open: true,
		closeOnOutsideClick: true,
		onClickOutside: (event: MouseEvent) => event.preventDefault()
	});
}

export function shouldAcceptADetailsRef() {
	return Details(internal, { ref: details });
}

export function shouldRejectIncorrectRef() {
	// @ts-expect-error it draws a details
	return Details(internal, { ref: div });
}

export function shouldNotAcceptAsOnASummary() {
	// @ts-expect-error a Details.Summary is always a summary
	return Details.Summary(internal, { as: 'button' });
}
