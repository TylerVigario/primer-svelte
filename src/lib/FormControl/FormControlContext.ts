// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/FormControl/_FormControlContext.tsx and _FormControlContextProvider.tsx, in
// github.com/primer/react.
//
// It leaves out isReferenced and validationStatus. Primer's FormControl sets isReferenced only for
// SelectPanel, which isn't ported, and never sets validationStatus.
//
// It departs from Primer in that:
// - it also carries the FormControl's layout and whether it was given a leading visual, from which
//   an input in it works out what Primer's FormControl hands it, and what to warn of.
// - labelId is always the id derived from the FormControl's, where Primer takes the label's own id
//   when it has one: a Svelte component can't read the props of the label it is given. The label
//   still draws its own id.
// - it carries formControlInputProps, with which an input takes from its FormControl what Primer's
//   FormControl hands the input among its children.
// - the input's aria-describedby, and the one useFormControlForwardedProps returns, list the
//   input's own ids first, then the validation message's and the caption's, without duplicates.
//   Primer 38.50.0 lets the caption's id replace the input's own in the horizontal layout, and the
//   input's own replace the message's and caption's in the vertical layout and in
//   useFormControlForwardedProps, so one set goes unannounced. Primer's staff filed this as a bug
//   in primer/react issue 9068, and set out the order in issue 9155.
// - it carries setters by which a caption or validation message given its own id tells the
//   FormControl that id, which captionId and validationMessageId then are.
import { createContext } from 'svelte';
import { warning } from '../internal/utils/warning.js';
import type { FormControlProps } from './types.js';

/** What a FormControl tells the parts and the input inside it. */
export interface FormControlContext extends Pick<FormControlProps, 'disabled' | 'id' | 'required'> {
	captionId?: string;
	validationMessageId?: string;
	labelId?: string;
	layout?: 'horizontal' | 'vertical';
	hasLeadingVisual?: boolean;
	/** Tells the FormControl the id its caption was given, or that it has none. */
	setOwnCaptionId?: (id: string | undefined) => void;
	/** Tells the FormControl the id its validation message was given, or that it has none. */
	setOwnValidationMessageId?: (id: string | undefined) => void;
}

const [get, set, has] = createContext<FormControlContext>();

/** The FormControl a component is in, or none. */
export function getFormControlContext(): FormControlContext | undefined {
	return has() ? get() : undefined;
}

/** Tells the parts and the input inside this component which FormControl they are in. */
export const setFormControlContext = set;

/**
 * The ids in id reference lists such as aria-describedby, in the order given and without
 * duplicates. A list is split on ASCII whitespace; other whitespace may be part of an id.
 */
function mergeIdRefs(...lists: (string | undefined)[]): string {
	const ids = lists.flatMap((list) => list?.split(/[\t\n\f\r ]+/).filter(Boolean) ?? []);
	return [...new Set(ids)].join(' ');
}

type FormControlForwardedProps = Pick<FormControlProps, 'disabled' | 'id' | 'required'> & {
	'aria-describedby'?: string;
};

const forwardedKeys = ['disabled', 'id', 'required', 'aria-describedby'] as const;

/**
 * Make any component compatible with `FormControl`'s automatic wiring up of accessibility attributes & validation by
 * reading the props from this hook and merging them with the passed-in props. If used outside of `FormControl`, this
 * hook has no effect.
 *
 * Call it while the component is first set up, as with any of Svelte's contexts. The props it
 * returns follow the FormControl's as they change, and the passed-in props' values, by the keys they
 * had when it was called.
 *
 * @param externalProps The external props passed to this component. If provided, these props will be merged with the
 * `FormControl` props, with external props taking priority, but for `aria-describedby`, which lists the external ids
 * first, then the `FormControl`'s.
 */
export function useFormControlForwardedProps<P extends object>(
	externalProps: P
): P & FormControlForwardedProps {
	const context = getFormControlContext();
	if (!context) return externalProps;

	const external = externalProps as Record<PropertyKey, unknown>;
	const externalOr = (key: string, fromContext: unknown) =>
		key in external ? external[key] : fromContext;
	const forwarded: Record<(typeof forwardedKeys)[number], () => unknown> = {
		disabled: () => externalOr('disabled', context.disabled),
		id: () => externalOr('id', context.id),
		required: () => externalOr('required', context.required),
		'aria-describedby': () =>
			mergeIdRefs(
				external['aria-describedby'] as string | undefined,
				context.validationMessageId,
				context.captionId
			) || undefined
	};
	const merged = {};
	for (const key of forwardedKeys) {
		Object.defineProperty(merged, key, { enumerable: true, get: forwarded[key] });
	}
	for (const key of Reflect.ownKeys(external)) {
		if (key in merged) continue;
		Object.defineProperty(merged, key, { enumerable: true, get: () => external[key] });
	}
	return merged as P & FormControlForwardedProps;
}

type InputProps = {
	id?: string;
	disabled?: boolean;
	required?: boolean;
	'aria-describedby'?: string;
};

/**
 * What the input in a FormControl draws, from the FormControl and from its own props, as Primer's
 * FormControl hands them to the input among its children. In the horizontal layout the
 * FormControl's replace the input's own, and a radio is never required; in the vertical layout the
 * input's own win. In both, aria-describedby lists the input's own ids first, then the
 * FormControl's. Outside a FormControl, the input's own.
 */
export function formControlInputProps(
	formControl: FormControlContext | undefined,
	own: InputProps,
	{ radio = false } = {}
): InputProps {
	if (!formControl) return own;
	if (formControl.layout === 'horizontal') {
		return {
			id: formControl.id,
			disabled: formControl.disabled,
			// allow checkboxes to be required
			required: formControl.required && !radio,
			'aria-describedby': mergeIdRefs(own['aria-describedby'], formControl.captionId) || undefined
		};
	}
	return {
		id: own.id ?? formControl.id,
		disabled: own.disabled ?? formControl.disabled,
		required: own.required ?? formControl.required,
		// Primer writes an empty aria-describedby here when there is nothing to describe the input.
		'aria-describedby': mergeIdRefs(
			own['aria-describedby'],
			formControl.validationMessageId,
			formControl.captionId
		)
	};
}

/** Warns, as Primer's FormControl does, of the props the input in it was given itself. */
export function warnOfOwnInputProps(own: { id?: unknown; disabled?: unknown; required?: unknown }) {
	warning(
		own.id,
		`instead of passing the 'id' prop directly to the input component, it should be passed to the parent component, <FormControl>`
	);
	warning(
		own.disabled,
		`instead of passing the 'disabled' prop directly to the input component, it should be passed to the parent component, <FormControl>`
	);
	warning(
		own.required,
		`instead of passing the 'required' prop directly to the input component, it should be passed to the parent component, <FormControl>`
	);
}

/**
 * Warns, as Primer's FormControl does, of the props a text field or select in it was given itself, and
 * of a leading visual in the horizontal layout. It also warns of a validation message beside an input
 * with no validationStatus of its own, which Primer's FormControl hands it from the message.
 */
export function warnOfFieldInput(
	formControl: FormControlContext,
	own: { id?: unknown; disabled?: unknown; required?: unknown; validationStatus?: unknown }
) {
	warnOfOwnInputProps(own);
	warning(
		formControl.layout === 'horizontal' && formControl.hasLeadingVisual,
		'A leading visual is only rendered for a checkbox or radio form control. If you want to render a leading visual inside of your input, check if your input supports a leading visual.'
	);
	warning(
		formControl.layout !== 'horizontal' && formControl.validationMessageId && !own.validationStatus,
		`the input isn't drawn in its validation message's state: pass the message's variant to the input component as validationStatus`
	);
}

/**
 * Warns of a validation message for a checkbox or radio, as Primer's FormControl does, and of a
 * checkbox or radio in the vertical layout, which Primer's FormControl doesn't draw it in.
 */
export function warnOfChoiceInput(formControl: FormControlContext) {
	warning(
		formControl.validationMessageId,
		'Validation messages are not rendered for an individual checkbox or radio. The validation message should be shown for all options.'
	);
	warning(
		formControl.layout !== 'horizontal',
		`a checkbox or radio is laid out horizontally: pass layout="horizontal" to the parent component, <FormControl>`
	);
}
