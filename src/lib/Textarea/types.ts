import type { HTMLTextareaAttributes } from 'svelte/elements';
import type { FormValidationStatus } from '../utils/types/FormValidationStatus.js';

type TextareaOwnProps = {
	/** Disables the textarea, which can then not be reached, changed or resized. */
	disabled?: boolean | null;
	/**
	 * Says that the textarea has to be filled in, to screen readers. The browser isn't told, and so lets a
	 * form be sent without it: check for it in the app, and show what is wrong in a
	 * `FormControl.Validation`.
	 */
	required?: boolean | null;
	/** Draws the textarea in the state of a form's validation. */
	validationStatus?: FormValidationStatus;
	/**
	 * Whether the textarea takes the full width of what it is in.
	 *
	 * @default false
	 */
	block?: boolean;
	/**
	 * Which ways the textarea can be resized by dragging its corner.
	 *
	 * @default 'both'
	 */
	resize?: 'none' | 'both' | 'horizontal' | 'vertical';
	/**
	 * Whether the textarea is as high as its text, and grows with it. It then takes no notice of `rows`:
	 * give it a `minHeight` and a `maxHeight` instead. In a browser without the CSS property
	 * `field-sizing`, it stays as high as its `rows`.
	 *
	 * @default false
	 */
	autoSize?: boolean;
	/**
	 * Uses a higher-contrast background color.
	 *
	 * @default false
	 * @deprecated Omit this prop to use the default background.
	 */
	contrast?: boolean;
	/** The least height of the textarea, in pixels. */
	minHeight?: number;
	/** The most height of the textarea, in pixels. Its text scrolls beyond that. */
	maxHeight?: number;
	/**
	 * How many lines of text the textarea has room for.
	 *
	 * @default 7
	 */
	rows?: number;
	/**
	 * How many characters wide the textarea is, about, where there is room for it.
	 *
	 * @default 30
	 */
	cols?: number;
	/**
	 * How many characters the textarea should have at most. A count of those left is shown below it, and
	 * told to screen readers. More can be typed: the textarea then looks invalid, and says how many are
	 * over.
	 */
	characterLimit?: number;
	/** What is in the textarea, which can be bound with `bind:value`. */
	value?: string | null;
	/** What is in the textarea at first, and once its form is reset. */
	defaultValue?: string | null;
	/** The textarea, bound with `bind:ref`. */
	ref?: HTMLTextAreaElement | null;
};

/** A Textarea's props, with the attributes of the textarea it draws. Its `class` is its box's. */
export type TextareaProps = TextareaOwnProps &
	Omit<HTMLTextareaAttributes, keyof TextareaOwnProps | 'children'>;
