// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// the prop types in packages/react/src/internal/components/TextInputWrapper.tsx, in
// github.com/primer/react.
//
// It departs from Primer only in that the wrapper takes the attributes Svelte types for a <span>,
// where Primer names className, style, onClick and children, and style is a string.

import type { HTMLAttributes } from 'svelte/elements';
import type { FormValidationStatus } from '../../../utils/types/FormValidationStatus.js';

export type TextInputSizes = 'small' | 'medium' | 'large';

export type StyledTextInputBaseWrapperProps = {
	/**
	 * Whether the input takes the full width of its container.
	 *
	 * @default false
	 */
	block?: boolean;
	/**
	 * Uses a higher-contrast background color.
	 *
	 * @default false
	 * @deprecated Omit this prop to use the default background.
	 */
	contrast?: boolean;
	/**
	 * Whether the input is disabled.
	 *
	 * @default false
	 */
	disabled?: boolean;
	hasTrailingAction?: boolean;
	isInputFocused?: boolean;
	/**
	 * Whether the input text uses a monospace font.
	 *
	 * @default false
	 */
	monospace?: boolean;
	/**
	 * Styles the input to match a form validation status.
	 */
	validationStatus?: FormValidationStatus;
	/**
	 * Creates a smaller or larger input than the default.
	 *
	 * @deprecated Use `size` prop instead
	 */
	variant?: TextInputSizes;
	/**
	 * Creates a smaller or larger input than the default.
	 */
	size?: TextInputSizes;
	/**
	 * Sets the width of the input.
	 *
	 * @deprecated Update `width` using CSS modules or style.
	 */
	width?: string | number;
	/**
	 * Sets the minimum width of the input.
	 *
	 * @deprecated Update `min-width` using CSS modules or style.
	 */
	minWidth?: string | number;
	/**
	 * Sets the maximum width of the input.
	 *
	 * @deprecated Update `max-width` using CSS modules or style.
	 */
	maxWidth?: string | number;
};

export type TextInputBaseWrapperProps = StyledTextInputBaseWrapperProps &
	Omit<HTMLAttributes<HTMLSpanElement>, keyof StyledTextInputBaseWrapperProps>;

export type StyledTextInputWrapperProps = {
	hasLeadingVisual?: boolean;
	hasTrailingVisual?: boolean;
} & StyledTextInputBaseWrapperProps;

export type TextInputWrapperProps = StyledTextInputWrapperProps &
	Omit<HTMLAttributes<HTMLSpanElement>, keyof StyledTextInputWrapperProps>;
