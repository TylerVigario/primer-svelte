import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLDialogAttributes } from 'svelte/elements';
import type { ButtonProps, IconButtonProps } from '../Button/types.js';

/** What closed a Dialog: its close button, or else Escape or a press outside of it. */
export type DialogCloseGesture = 'close-button' | 'escape';

/**
 * `small` corresponds to `296px`, `medium` corresponds to `320px`, `large` corresponds to `480px`,
 * `xlarge` corresponds to `640px`. A number is in pixels, and any other string is a CSS width.
 */
export type DialogWidth = 'small' | 'medium' | 'large' | 'xlarge' | (string & {}) | number;

export type DialogHeight = 'small' | 'large' | 'auto';

/** Where a Dialog is in the window: in its middle, or at a side, from top to bottom. */
export type DialogPosition = 'center' | 'left' | 'right';

/** Where a Dialog is in a window that is narrower than 768px. */
export type DialogNarrowPosition = 'center' | 'bottom' | 'fullscreen';

/** A button of a Dialog's footer: a Button's props, with its text and its variant by other names. */
export type DialogButtonProps = Omit<
	ButtonProps,
	'as' | 'autofocus' | 'children' | 'content' | 'ref' | 'variant'
> & {
	/**
	 * The variant of the Button. `normal` is another name for `default`.
	 *
	 * @default 'default'
	 */
	buttonType?: 'default' | 'primary' | 'danger' | 'normal';
	/** The text of the Button. */
	content: string | Snippet;
	/**
	 * Whether the button has the focus as the Dialog opens. The first one that says so has it.
	 *
	 * @default false
	 */
	autofocus?: boolean;
};

export type DialogProps = Omit<
	HTMLDialogAttributes,
	'aria-modal' | 'closedby' | 'height' | 'open' | 'role' | 'style' | 'title' | 'width'
> & {
	/**
	 * The title of the Dialog, which names it.
	 *
	 * @default 'Dialog'
	 */
	title?: string | Snippet;
	/** What is below the title, in smaller type. It describes the Dialog. */
	subtitle?: string | Snippet;
	/**
	 * A `Dialog.Header` to draw in place of the Dialog's own, with a `Dialog.Title` in it, which names
	 * the Dialog, and a `Dialog.CloseButton`.
	 */
	header?: Snippet;
	/** A `Dialog.Body` to draw in place of the Dialog's own, which the children are in. */
	body?: Snippet;
	/** A `Dialog.Footer` to draw in place of the one for `footerButtons`. */
	footer?: Snippet;
	/** The buttons of the footer. */
	footerButtons?: DialogButtonProps[];
	/**
	 * Called when the user closes the Dialog, with what they did: `close-button`, or else `escape`, for
	 * a press outside of it too. The app then takes the Dialog off the page, unless it has a reason to
	 * keep it open.
	 */
	onClose: (gesture: DialogCloseGesture) => void;
	/**
	 * The ARIA role of the Dialog. Use `alertdialog` for a brief, important message that the user has to
	 * answer.
	 *
	 * @default 'dialog'
	 */
	role?: 'dialog' | 'alertdialog';
	/**
	 * The width of the Dialog, which is never wider than the window.
	 *
	 * @default 'xlarge'
	 */
	width?: DialogWidth;
	/**
	 * The height of the Dialog. `small` corresponds to `480px`, `large` corresponds to `640px`, and
	 * `auto` is as high as what is in it. It is never higher than the window.
	 *
	 * @default 'auto'
	 */
	height?: DialogHeight;
	/**
	 * Where the Dialog is in the window. One that has fields to fill in should be `fullscreen` where the
	 * window is narrow.
	 *
	 * @default { narrow: 'center', regular: 'center' }
	 */
	position?: DialogPosition | { narrow?: DialogNarrowPosition; regular?: DialogPosition };
	/**
	 * Where a Dialog in the middle of the window is from top to bottom: in the middle too unless `top` or
	 * `bottom` says that it is 64 pixels from there.
	 */
	align?: 'top' | 'center' | 'bottom';
	/** The element to focus as the Dialog closes, in place of the one that had the focus before it. */
	returnFocusRef?: HTMLElement | null;
	/** The element to focus as the Dialog opens, in place of the first that can have it. */
	initialFocusRef?: HTMLElement | null;
	/** The CSS declarations of the Dialog. */
	style?: string | null;
	/** What is in the Dialog's body. */
	children?: Snippet;
	/** The dialog drawn, bound with `bind:ref`. */
	ref?: HTMLDialogElement | null;
};

type DialogPartProps<T extends EventTarget> = HTMLAttributes<T> & {
	/** The element drawn, bound with `bind:ref`. */
	ref?: T | null;
};

export type DialogHeaderProps = DialogPartProps<HTMLDivElement>;
export type DialogTitleProps = DialogPartProps<HTMLHeadingElement>;
export type DialogSubtitleProps = DialogPartProps<HTMLHeadingElement>;
export type DialogBodyProps = DialogPartProps<HTMLDivElement>;
export type DialogFooterProps = DialogPartProps<HTMLDivElement>;

export type DialogButtonsProps = {
	/** The buttons to draw. */
	buttons: DialogButtonProps[];
};

export type DialogCloseButtonProps = Omit<
	IconButtonProps,
	'aria-label' | 'aria-labelledby' | 'as' | 'icon' | 'onclick' | 'variant'
> & {
	/** Called with a click on it, in place of the `onClose` of the Dialog that it is in. */
	onClose?: () => void;
	/**
	 * What names it.
	 *
	 * @default 'Close'
	 */
	'aria-label'?: string;
};
