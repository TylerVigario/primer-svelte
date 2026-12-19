// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/CheckboxGroup/CheckboxGroupContext.ts, in github.com/primer/react.
//
// It leaves out nothing, and departs from Primer in nothing.
import { getContext, setContext } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What a CheckboxGroup tells the checkboxes in it. */
export type CheckboxGroupContext = {
	disabled?: boolean;
	onchange?: HTMLInputAttributes['onchange'];
};

const key = Symbol('CheckboxGroupContext');

/** The group a checkbox is in, or, as in Primer, an empty one if it is in none. */
export function getCheckboxGroupContext(): CheckboxGroupContext {
	return getContext<CheckboxGroupContext | undefined>(key) ?? {};
}

/** Tells the checkboxes inside this component which group they are in. */
export function setCheckboxGroupContext(context: CheckboxGroupContext): CheckboxGroupContext {
	return setContext(key, context);
}
