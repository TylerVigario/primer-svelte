// @primer/react 38.50.0's type tests (packages/react/src/CounterLabel/CounterLabel.types.test.tsx),
// case by case, as calls of the port's CounterLabel, which svelte-check checks the way it checks one
// drawn in markup.
import type { ComponentInternals } from 'svelte';
import CounterLabel from './CounterLabel.svelte';

declare const internal: ComponentInternals;

export function shouldAcceptCallWithNoProps() {
	return CounterLabel(internal, {});
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return CounterLabel(internal, { backgroundColor: 'whitesmoke' });
}
