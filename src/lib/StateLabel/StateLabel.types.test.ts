// @primer/react 38.50.0's type tests (packages/react/src/StateLabel/__tests__/StateLabel.types.test.tsx),
// case by case, as calls of the port's StateLabel, which svelte-check checks the way it checks one
// drawn in markup, and tests of its status.
import type { ComponentInternals } from 'svelte';
import StateLabel from './StateLabel.svelte';

declare const internal: ComponentInternals;

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return StateLabel(internal, { status: 'open', backgroundColor: 'bisque' });
}

export function shouldNotAcceptCallWithNoStatus() {
	// @ts-expect-error status is required
	return StateLabel(internal, {});
}

export function shouldNotAcceptAnUnknownStatus() {
	// @ts-expect-error status is one of Primer's
	return StateLabel(internal, { status: 'merged' });
}
