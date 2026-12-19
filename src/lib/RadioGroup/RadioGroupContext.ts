// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/RadioGroup/RadioGroupContext.ts, in github.com/primer/react.
//
// It departs from Primer only in that Svelte's context has no default, so a radio outside a group
// reads undefined where Primer's reads null.
import { getContext, setContext } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What a RadioGroup tells the radios in it. */
export type RadioGroupContext = {
	disabled?: boolean;
	onchange?: HTMLInputAttributes['onchange'];
	name: string;
};

const key = Symbol('RadioGroupContext');

/** The group a radio is in, if it is in one. */
export function getRadioGroupContext(): RadioGroupContext | undefined {
	return getContext(key);
}

/** Tells the radios inside this component which group they are in. */
export function setRadioGroupContext(context: RadioGroupContext): RadioGroupContext {
	return setContext(key, context);
}
