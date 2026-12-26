import type { Component, Snippet } from 'svelte';
import type { SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type TokenSizeKeys = 'small' | 'medium' | 'large' | 'xlarge';

/** The elements a Token can be. */
export type TokenAs = 'a' | 'button' | 'span';

type TokenOwnProps = {
	/** The text label inside the token */
	text: string | Snippet;
	/**
	 * The function that gets called when a user clicks the remove button, or keys "Backspace" or
	 * "Delete" when focused on the token
	 */
	onRemove?: () => void;
	/** Whether the remove button should be left out of a token that has an `onRemove` */
	hideRemoveButton?: boolean;
	/**
	 * Whether the token is selected. It changes only how the token looks: screen readers aren't told.
	 */
	isSelected?: boolean;
	/** A unique identifier that can be associated with the token */
	id?: number | string | null;
	/**
	 * Which size the token will be rendered at
	 *
	 * @default 'medium'
	 */
	size?: TokenSizeKeys;
	/**
	 * Whether or not the token is disabled (non-interactive). A disabled token can't be removed. A
	 * link still leads where its `href` says.
	 */
	disabled?: boolean | null;
	/**
	 * A component that renders before the token text, such as an Octicon. It is not rendered when
	 * `size` is `'small'`.
	 */
	leadingVisual?: Component<Record<never, never>, object, string>;
};

/** A Token's props, with the attributes of the element it is: a span unless `as` names another. */
export type TokenProps<As extends keyof SvelteHTMLElements = 'span'> = Omit<
	SvelteHTMLElements[As],
	keyof TokenOwnProps | 'children'
> &
	TokenOwnProps & {
		/**
		 * The element to render the token as
		 *
		 * @default 'span'
		 */
		as?: As & TokenAs;
		/**
		 * The element drawn, bound with `bind:ref`. A link or a button that has a remove button is drawn
		 * inside a span, beside that button, and this is the span.
		 */
		ref?: LinkElement<As> | HTMLSpanElement | null;
	};
