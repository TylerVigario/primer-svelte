import type { HTMLInputAttributes } from 'svelte/elements';

type OwnProps = {
	/**
	 * A unique value that is never shown to the user.
	 * Used during form submission and to identify which radio button in a group is selected
	 */
	value: string;
	/**
	 * Name attribute of the input element. Required for grouping radio inputs
	 */
	name?: string;
	/**
	 * Modifies the native disabled state of the radio button
	 */
	disabled?: boolean;
	/**
	 * Indicates whether the radio button is selected
	 */
	checked?: boolean;
	/**
	 * Indicates whether the radio button must be checked before the form can be submitted
	 */
	required?: boolean;
	/** The input, bound with `bind:ref`. */
	ref?: HTMLInputElement | null;
};

// Primer's props, where they are typed more narrowly than Svelte types an input's attributes.
export type RadioProps = OwnProps & Omit<HTMLInputAttributes, keyof OwnProps>;
