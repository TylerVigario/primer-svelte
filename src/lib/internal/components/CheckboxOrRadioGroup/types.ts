import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { FormValidationStatus } from '../../../utils/types/FormValidationStatus.js';

export type CheckboxOrRadioGroupProps = {
	/** Class name for custom styling */
	class?: ClassValue;
	/**
	 * Used when associating the input group with a label other than the group's `Label` subcomponent
	 */
	'aria-labelledby'?: string;
	/**
	 * Whether the input group allows user input
	 *
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * The unique identifier for this input group. Used to associate the label, validation text, and caption text.
	 * You may want a custom ID to make it easier to select elements in integration tests.
	 * Defaults to a generated ID.
	 */
	id?: string;
	/**
	 * If true, the user must make a selection before the owning form can be submitted
	 *
	 * @default false
	 */
	required?: boolean;
	/**
	 * Set by `CheckboxGroup` and `RadioGroup` to identify the rendered group.
	 *
	 * @private
	 */
	'data-component'?: string;
	/** The group's label: its `Label`, which the group draws in a legend. */
	label?: Snippet;
	/** A caption under the label: the group's `Caption`. */
	caption?: Snippet;
	/** A validation message under the group: the group's `Validation`. */
	validation?: Snippet;
	/** The inputs in the group. */
	children?: Snippet;
};

export type CheckboxOrRadioGroupLabelProps = {
	/** Class name for custom styling */
	class?: ClassValue;
	/**
	 * Whether to visually hide the fieldset legend
	 *
	 * @default false
	 */
	visuallyHidden?: boolean;
	children?: Snippet;
};

export type CheckboxOrRadioGroupCaptionProps = {
	/** Class name for custom styling */
	class?: ClassValue;
	children?: Snippet;
};

export type CheckboxOrRadioGroupValidationProps = {
	/** Changes the visual style to match the validation status */
	variant: FormValidationStatus;
	children?: Snippet;
};
