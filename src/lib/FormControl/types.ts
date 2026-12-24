import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { FormValidationStatus } from '../utils/types/FormValidationStatus.js';

export type FormControlProps = {
	/**
	 * One input component (such as `Select`, `Checkbox` or `Radio`). The label, caption, validation
	 * message and leading visual are given as the snippets of those names.
	 */
	children?: Snippet;
	/** A `FormControl.Label`. */
	label?: Snippet;
	/** A `FormControl.Caption`. */
	caption?: Snippet;
	/**
	 * A `FormControl.Validation`. The input isn't drawn in its state unless `validationStatus` is
	 * written on the input too.
	 */
	validation?: Snippet;
	/** A `FormControl.LeadingVisual`, drawn in the horizontal layout. */
	leadingVisual?: Snippet;
	/**
	 * Whether the control allows user input
	 *
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * The unique identifier for this control. Used to associate the label, validation text, and caption text.
	 * Defaults to a generated ID.
	 */
	id?: string;
	/**
	 * If true, the user must specify a value for the input before the owning form can be submitted
	 *
	 * @default false
	 */
	required?: boolean;
	/**
	 * The direction the content flows. Vertical layout is used by default; a checkbox or radio
	 * needs `layout="horizontal"` written on its FormControl.
	 *
	 * @default 'vertical'
	 */
	layout?: 'horizontal' | 'vertical';
	/**
	 * Class name(s) for custom styling.
	 */
	class?: ClassValue;
	/**
	 * Inline styles applied to the root element.
	 */
	style?: string;
	/** The root element, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

// Attributes with a hyphen in their names, such as data-testid, which JSX lets through to Primer's
// parts without their types naming them.
type HyphenatedAttributes = { [name: `${string}-${string}`]: unknown };

export type FormControlLabelProps = {
	/**
	 * Whether the label should be visually hidden
	 *
	 * @default false
	 */
	visuallyHidden?: boolean;
	/**
	 * The text to display when the field is required
	 *
	 * @default '*'
	 */
	requiredText?: string;
	/**
	 * Whether to show or hide the required text in the accessibility tree, the required text is still shown visually.
	 *
	 * @default true
	 */
	requiredIndicator?: boolean;
	/**
	 * The `id` of the label element. Defaults to an ID derived from FormControl's `id`.
	 */
	id?: string;
	/**
	 * Class name(s) for custom styling.
	 */
	class?: ClassValue;
	/**
	 * Inline styles applied to the label element.
	 */
	style?: string;
	/**
	 * Overrides the `htmlFor` set from FormControl's context.
	 * The unique identifier for the associated input.
	 */
	htmlFor?: string;
	/**
	 * The label element can be changed to a 'legend' when it's being used to label a fieldset, or a 'span' when it's being used to label an element that is not a form input. For example: when using a FormControl to render a labeled SegmentedControl, the label should be a 'span'.
	 *
	 * @default 'label'
	 */
	as?: 'label' | 'legend' | 'span';
	disabled?: boolean;
	required?: boolean;
	children?: Snippet;
} & HyphenatedAttributes;

export type FormControlCaptionProps = {
	/**
	 * Custom ID to override the ID set by FormControl's context
	 */
	id?: string;
	/**
	 * Class name(s) for custom styling.
	 */
	class?: ClassValue;
	/**
	 * Inline styles applied to the caption element.
	 */
	style?: string;
	children?: Snippet;
};

export type FormControlValidationProps = {
	/**
	 * Changes the visual style to match the validation status
	 */
	variant: FormValidationStatus;
	/**
	 * May be used to override the ID assigned by FormControl's context
	 */
	id?: string;
	/**
	 * Class name(s) for custom styling.
	 */
	class?: ClassValue;
	/**
	 * Inline styles applied to the validation message element.
	 */
	style?: string;
	children?: Snippet;
};

export type FormControlLeadingVisualProps = {
	/**
	 * Inline styles applied to the leading visual container.
	 */
	style?: string;
	children?: Snippet;
};
