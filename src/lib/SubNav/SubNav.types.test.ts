// @primer/react 38.50.0's type tests (packages/react/src/SubNav/SubNav.types.test.tsx), case by case,
// as calls of the port's SubNav, which svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import { SubNav } from './index.js';

declare const internal: ComponentInternals;
declare const anchor: HTMLAnchorElement;
declare const div: HTMLDivElement;

export function shouldAcceptCallWithNoProps() {
	return [SubNav(internal, {}), SubNav.Link(internal, {}), SubNav.Links(internal, {})];
}

export function shouldNotAcceptSystemProps() {
	return [
		// @ts-expect-error system props should not be accepted
		SubNav(internal, { backgroundColor: 'thistle' }),
		// @ts-expect-error system props should not be accepted
		SubNav.Link(internal, { backgroundColor: 'thistle' }),
		// @ts-expect-error system props should not be accepted
		SubNav.Links(internal, { backgroundColor: 'thistle' })
	];
}

// Beyond Primer's tests.

export function shouldNotAcceptWhatDoesNothingInPrimer() {
	return [
		// @ts-expect-error align does nothing in Primer's
		SubNav(internal, { align: 'right' }),
		// @ts-expect-error full does nothing in Primer's
		SubNav(internal, { full: true }),
		// @ts-expect-error to does nothing on an a
		SubNav.Link(internal, { to: '/' })
	];
}

export function shouldAcceptTheRefOfWhatItDraws() {
	return [
		SubNav(internal, { ref: div }),
		SubNav.Link(internal, { ref: anchor }),
		SubNav.Links(internal, { ref: div })
	];
}

export function shouldRejectIncorrectRef() {
	return [
		// @ts-expect-error a link draws an a
		SubNav.Link(internal, { ref: div }),
		// @ts-expect-error the links are in a div
		SubNav.Links(internal, { ref: anchor })
	];
}
