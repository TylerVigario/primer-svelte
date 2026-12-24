// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/RadioGroup/RadioGroupContext.ts, in github.com/primer/react.
//
// It departs from Primer only in that:
// - Svelte's context has no default, so a radio outside a group reads undefined where Primer's
//   reads null.
// - it carries the group's value, whether the group checks its radios by it and is drawn, and an
//   attachment by which the group finds its radios' inputs, where Primer's RadioGroup has no
//   value.
import { getContext, setContext } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What a RadioGroup tells the radios in it. */
export type RadioGroupContext = {
	disabled?: boolean;
	onchange?: HTMLInputAttributes['onchange'];
	name: string;
	/** The value of the radio chosen in the group, or null for none. */
	value?: string | null;
	/** Whether the group checks the radio of its value, and unchecks the rest. */
	checksRadios?: boolean;
	/** Whether the group is drawn. Until it is, a group with a value leaves its inputs as they are. */
	drawn?: boolean;
	/** Tells the group of a radio's input. */
	radio?: Attachment<HTMLInputElement>;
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
