import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes, HTMLInputAttributes } from 'svelte/elements';
import type { ButtonVariant } from '../Button/types.js';
import type { StyledTextInputWrapperProps } from '../internal/components/TextInputWrapper/types.js';
import type { TooltipDirection } from '../Tooltip/types.js';

type TextInputOwnProps = Pick<
	StyledTextInputWrapperProps,
	| 'block'
	| 'contrast'
	| 'monospace'
	| 'width'
	| 'maxWidth'
	| 'minWidth'
	| 'variant'
	| 'size'
	| 'validationStatus'
> & {
	/** Disables the input, which can then not be reached or changed. */
	disabled?: boolean | null;
	/**
	 * Says that the input has to be filled in, to screen readers. The browser isn't told, and so lets a
	 * form be sent without it: check for it in the app, and show what is wrong in a
	 * `FormControl.Validation`.
	 */
	required?: boolean | null;
	/**
	 * Whether to show a loading indicator in the input. Give an input that will load `false` until it
	 * does, which keeps the room for the indicator.
	 */
	loading?: boolean;
	/**
	 * Where the loading indicator is: `leading` before the text, `trailing` after it, and `auto` in place
	 * of the `leadingVisual`, or after the text where there is none.
	 *
	 * @default 'auto'
	 */
	loaderPosition?: 'auto' | 'leading' | 'trailing';
	/**
	 * What screen readers say of the input while it loads. Say what is loading, where that is shown on the
	 * page too.
	 *
	 * @default 'Loading'
	 */
	loaderText?: string;
	/** What is in the input before its text, such as an Octicon or a currency. */
	leadingVisual?: Snippet | string;
	/** What is in the input after its text, such as an Octicon or a unit. */
	trailingVisual?: Snippet | string;
	/**
	 * A `TextInput.Action`, a button in the input after its text. The input gets the focus as it is
	 * pressed, unless it moves the focus itself.
	 */
	trailingAction?: Snippet;
	/**
	 * How many characters the input should have at most. A count of those left is shown below it, and told
	 * to screen readers. More can be typed: the input then looks invalid, and says how many are over.
	 */
	characterLimit?: number;
	/**
	 * What is in the input, which can be bound with `bind:value`. As with Svelte's own, an input of the
	 * type `number` hands the binding a number, or null when it is empty.
	 */
	value?: string | number | null;
	/** What is in the input at first, and once its form is reset. */
	defaultValue?: string | number | null;
	'data-component'?: string;
	/** The input, bound with `bind:ref`. */
	ref?: HTMLInputElement | null;
};

/** A TextInput's props, with the attributes of the input it draws. Its `class` and widths are its box's. */
export type TextInputProps = TextInputOwnProps & Omit<HTMLInputAttributes, keyof TextInputOwnProps>;

type TextInputActionOwnProps = {
	/** Names the button, and is shown in its tooltip. */
	'aria-label'?: string;
	/** The id of an element that names the button instead. It then has no tooltip. */
	'aria-labelledby'?: string;
	/** What is in the button, such as an Octicon. */
	icon?: Snippet;
	/**
	 * Where the tooltip is.
	 *
	 * @default 's'
	 */
	tooltipDirection?: TooltipDirection;
	/**
	 * The button's text, which is drawn in place of its `icon`. An `aria-label` then only describes it.
	 *
	 * @deprecated Give it an `icon`.
	 */
	children?: Snippet;
	/**
	 * The look of the button.
	 *
	 * @default 'invisible'
	 * @deprecated It should be `invisible`.
	 */
	variant?: ButtonVariant;
	/** The button, bound with `bind:ref`. */
	ref?: HTMLButtonElement | null;
};

/** A TextInput.Action's props, with the attributes of the button it draws. */
export type TextInputActionProps = TextInputActionOwnProps &
	Omit<HTMLButtonAttributes, keyof TextInputActionOwnProps>;
