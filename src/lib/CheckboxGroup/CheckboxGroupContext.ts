// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/CheckboxGroup/CheckboxGroupContext.ts, in github.com/primer/react.
//
// It leaves out nothing. It departs from Primer only in that it carries addStartingValue, with which
// a checkbox that starts checked gives its group its value, where Primer's CheckboxGroup reads the
// props of the checkboxes among its children.
import { getContext, setContext } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What a CheckboxGroup tells the checkboxes in it. */
export type CheckboxGroupContext = {
	disabled?: boolean;
	onchange?: HTMLInputAttributes['onchange'];
	/** Takes the value of a checkbox that starts checked, while the group is first drawn. */
	addStartingValue?: (value: string) => void;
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
