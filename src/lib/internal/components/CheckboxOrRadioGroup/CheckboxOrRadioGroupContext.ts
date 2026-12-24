// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupContext.tsx, in
// github.com/primer/react.
//
// It departs from Primer only in that it also marks the copy of the validation message that a
// group draws in its legend. Primer's group draws that copy from the message's children, which a
// Svelte component can't read, so the message draws the copy itself when it is marked.
import { createContext } from 'svelte';

/** What a CheckboxGroup or RadioGroup tells the parts in it. */
export type CheckboxOrRadioGroupContext = {
	validationMessageId?: string;
	captionId?: string;
	parentName?: string;
	disabled?: boolean;
	required?: boolean;
};

const [get, set, has] = createContext<CheckboxOrRadioGroupContext>();
const [, markLegendCopy, isMarkedLegendCopy] = createContext<true>();

/** The group a part is in, or, as in Primer, an empty one if it is in none. */
export function getCheckboxOrRadioGroupContext(): CheckboxOrRadioGroupContext {
	return has() ? get() : {};
}

/** Tells the parts inside this component which group they are in. */
export const setCheckboxOrRadioGroupContext = set;

/** Whether a validation message is drawn as the copy in its group's legend. */
export const isLegendCopy = isMarkedLegendCopy;

/** Marks what this component draws as the copy in its group's legend. */
export function setLegendCopy() {
	markLegendCopy(true);
}
