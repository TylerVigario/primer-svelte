import type { HTMLInputAttributes } from 'svelte/elements';

type OwnProps = {
	/**
	 * Applies an [indeterminate state](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox#attr-indeterminate) to the checkbox
	 *
	 * @default false
	 */
	indeterminate?: boolean;
	/**
	 * Modifies the native disabled state of the checkbox
	 */
	disabled?: boolean;
	/**
	 * Indicates whether the checkbox must be checked
	 */
	required?: boolean;
	/**
	 * Only used to inform ARIA attributes. Individual checkboxes do not have validation styles.
	 */
	validationStatus?: 'error' | 'success';
	/**
	 * A unique value that is never shown to the user.
	 * Used during form submission and to identify which checkbox inputs are selected
	 */
	value?: string;
	/**
	 * Overrides the `data-component` attribute. Used by Primer components that render a checkbox.
	 *
	 * @private
	 */
	'data-component'?: string;
	/** The input, bound with `bind:ref`. */
	ref?: HTMLInputElement | null;
};

// Primer's props, where they are typed more narrowly than Svelte types an input's attributes.
export type CheckboxProps = OwnProps & Omit<HTMLInputAttributes, keyof OwnProps>;
