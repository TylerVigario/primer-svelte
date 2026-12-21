// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupContext.tsx, in
// github.com/primer/react.
//
// It departs from Primer only in that it also marks the copy of the validation message that a
// group draws in its legend. Primer's group draws that copy from the message's children, which a
// Svelte component can't read, so the message draws the copy itself when it is marked.
import { getContext, setContext } from 'svelte';

/** What a CheckboxGroup or RadioGroup tells the parts in it. */
export type CheckboxOrRadioGroupContext = {
	validationMessageId?: string;
	captionId?: string;
	parentName?: string;
	disabled?: boolean;
	required?: boolean;
};

const key = Symbol('CheckboxOrRadioGroupContext');
const legendCopyKey = Symbol('CheckboxOrRadioGroupLegendCopy');

/** The group a part is in, or, as in Primer, an empty one if it is in none. */
export function getCheckboxOrRadioGroupContext(): CheckboxOrRadioGroupContext {
	return getContext<CheckboxOrRadioGroupContext | undefined>(key) ?? {};
}

/** Tells the parts inside this component which group they are in. */
export function setCheckboxOrRadioGroupContext(
	context: CheckboxOrRadioGroupContext
): CheckboxOrRadioGroupContext {
	return setContext(key, context);
}

/** Whether a validation message is drawn as the copy in its group's legend. */
export function isLegendCopy(): boolean {
	return getContext<boolean | undefined>(legendCopyKey) ?? false;
}

/** Marks what this component draws as the copy in its group's legend. */
export function setLegendCopy() {
	setContext(legendCopyKey, true);
}
