import type {
	HTMLOptgroupAttributes,
	HTMLOptionAttributes,
	HTMLSelectAttributes
} from 'svelte/elements';
import type { StyledTextInputWrapperProps } from '../internal/components/TextInputWrapper/types.js';

type SelectOwnProps = Omit<
	StyledTextInputWrapperProps,
	'variant' | 'contrast' | 'hasLeadingVisual' | 'hasTrailingVisual'
> & {
	/**
	 * Placeholder text to show when no option is selected. When `required` is set, this option is hidden from the dropdown menu.
	 */
	placeholder?: string;
	/**
	 * The value of the option the select starts on.
	 */
	defaultValue?: string | number | readonly string[];
	/**
	 * The value of the option chosen, which can be bound with `bind:value`. A choice hands the
	 * binding the option's value as a string.
	 */
	value?: string | number | readonly string[];
	/** The select, bound with `bind:ref`. */
	ref?: HTMLSelectElement | null;
};

// Primer's props: a select's attributes but `multiple`, with the wrapper's props but `variant` and
// `contrast`, where they are typed more narrowly than Svelte types a select's attributes.
export type SelectProps = SelectOwnProps &
	Omit<HTMLSelectAttributes, keyof SelectOwnProps | 'multiple'>;

export type SelectOptionProps = Omit<HTMLOptionAttributes, 'value'> & {
	/**
	 * The value submitted with the form when this option is selected.
	 */
	value: string;
};

export type SelectOptGroupProps = HTMLOptgroupAttributes;
