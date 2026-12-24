// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/CheckboxGroup/CheckboxGroupContext.ts, in github.com/primer/react.
//
// It leaves out nothing.
//
// It departs from Primer only in that:
// - it carries addStartingValue, with which a checkbox that starts checked gives its group its
//   value, where Primer's CheckboxGroup reads the props of the checkboxes among its children.
// - it carries the group's value, whether the group checks its checkboxes by it, select, with which
//   a checkbox tells its group that it was checked or unchecked, and an attachment by which the
//   group finds its checkboxes' inputs, where Primer's CheckboxGroup has no value.
import { getContext, setContext } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What a CheckboxGroup tells the checkboxes in it. */
export type CheckboxGroupContext = {
	disabled?: boolean;
	onchange?: HTMLInputAttributes['onchange'];
	/** Takes the value of a checkbox that starts checked, while the group is first drawn. */
	addStartingValue?: (value: string) => void;
	/** The values of the checkboxes checked in the group. */
	value?: string[];
	/** Whether the group checks the checkboxes whose values are in its own, and unchecks the rest. */
	checksCheckboxes?: boolean;
	/** Takes whether the checkbox of this value is checked, when a click or a reset changes it. */
	select?: (value: string, checked: boolean) => void;
	/** Tells the group of a checkbox's input. */
	checkbox?: Attachment<HTMLInputElement>;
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
