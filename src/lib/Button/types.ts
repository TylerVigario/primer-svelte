import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type ButtonVariant = 'default' | 'primary' | 'invisible' | 'danger' | 'link';

export type ButtonSize = 'small' | 'medium' | 'large';

type ButtonOwnProps = {
	/**
	 * Change the visual style of the button.
	 *
	 * @default 'default'
	 */
	variant?: ButtonVariant;
	/**
	 * Size of the button and fontSize of the text in the button
	 *
	 * @default 'medium'
	 */
	size?: ButtonSize;
	/**
	 * Disables a button. Avoid disabling buttons because it will make them inaccessible to users who
	 * rely on keyboard navigation. Buttons that are disabled cannot be clicked, selected, or navigated
	 * through.
	 */
	disabled?: boolean | null;
	/**
	 * Allow a button to fill its container horizontally
	 *
	 * @default false
	 */
	block?: boolean;
	/**
	 * Whether the button is in a loading state. While loading, a spinner replaces the button's
	 * content, a click does nothing, and screen readers say so: don't add a loading message of your
	 * own for it, which would be said twice.
	 *
	 * Give a button that will load `false` until it does. Going from `undefined` to `true` draws it
	 * again, and it loses the focus.
	 */
	loading?: boolean;
	/**
	 * What screen readers say as the button starts loading.
	 *
	 * @default 'Loading'
	 */
	loadingAnnouncement?: string;
	/**
	 * Whether the button looks visually disabled, but can still accept all the same interactions as an
	 * enabled button. This is intended to be used when a system error such as an outage prevents the
	 * button from performing its usual action. Its colors have more contrast than a disabled button's,
	 * as it can have a tooltip, or open a dialog, that says why it is inactive. One that is disabled too
	 * is disabled.
	 */
	inactive?: boolean;
	/**
	 * Whether the button label should wrap to multiple lines if it is longer than the button width
	 *
	 * @default false
	 */
	labelWrap?: boolean;
	/**
	 * Content alignment for when visuals are present
	 *
	 * @default 'center'
	 */
	alignContent?: 'start' | 'center';
	/** What comes before the button's text, such as an Octicon. */
	leadingVisual?: Snippet;
	/** What comes after the button's text, such as an Octicon. It is drawn in place of the `count`. */
	trailingVisual?: Snippet;
	/** What comes last in the button, after the trailing visual, such as a TriangleDownIcon. */
	trailingAction?: Snippet;
	/** The content of the button. */
	children?: Snippet;
	/** For counter buttons, the number to display. */
	count?: number | string;
	/**
	 * Displays a dot for new activity, on the button's boundary or on its leading visual, which it then
	 * needs. Screen readers aren't told of it: say what it means in the button's label or description.
	 */
	notificationIndicator?: 'button' | 'leadingVisual';
};

/** ButtonBase's props, with the attributes that any element takes. */
export type ButtonBaseProps = ButtonOwnProps &
	Omit<HTMLAttributes<HTMLElement>, keyof ButtonOwnProps> & {
		as: string;
		type?: string;
		ref?: HTMLElement | null;
	};

/** A button's props, with the attributes of the element it draws. */
type ButtonPropsOf<As extends keyof SvelteHTMLElements> = Omit<
	SvelteHTMLElements[As],
	keyof ButtonOwnProps
> &
	ButtonOwnProps & {
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

/** A Button's props, with the attributes of the element it draws: a button unless `as` names another. */
export type ButtonProps<As extends keyof SvelteHTMLElements = 'button'> = ButtonPropsOf<As> & {
	/**
	 * The element drawn. It should be a button, an a or a summary. A summary can't have `loading`, which
	 * draws it in a span, and a details opens only by a summary of its own.
	 *
	 * @default 'button'
	 */
	as?: As;
};

/** A LinkButton's props, with the attributes of the element it draws: an a unless `as` names another. */
export type LinkButtonProps<As extends keyof SvelteHTMLElements = 'a'> = ButtonPropsOf<As> & {
	/**
	 * The element drawn. It should be an a or a button.
	 *
	 * @default 'a'
	 */
	as?: As;
};
