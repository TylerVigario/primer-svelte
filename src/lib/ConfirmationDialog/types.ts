import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { DialogCloseGesture, DialogHeight, DialogWidth } from '../Dialog/types.js';

/** What closed a ConfirmationDialog: one of its two buttons, or what closes any Dialog. */
export type ConfirmationDialogGesture = DialogCloseGesture | 'cancel' | 'confirm';

export type ConfirmationDialogProps = {
	/**
	 * Called when the user answers or closes the dialog, with what they did. Only `confirm` is a yes. The
	 * app then takes the dialog off the page, unless it has a reason to keep it open.
	 */
	onClose: (gesture: ConfirmationDialogGesture) => void;
	/** The title, which names the dialog. This is usually a brief question. */
	title: string | Snippet;
	/**
	 * What is on the cancel button.
	 *
	 * @default 'Cancel'
	 */
	cancelButtonContent?: string | Snippet;
	/**
	 * What is on the confirm button.
	 *
	 * @default 'OK'
	 */
	confirmButtonContent?: string | Snippet;
	/**
	 * The kind of button that the confirm button is. Use `danger` for what can't be undone.
	 *
	 * @default 'normal'
	 */
	confirmButtonType?: 'normal' | 'primary' | 'danger';
	/**
	 * Whether the cancel button is loading.
	 *
	 * @default false
	 */
	cancelButtonLoading?: boolean;
	/**
	 * Whether the confirm button is loading.
	 *
	 * @default false
	 */
	confirmButtonLoading?: boolean;
	/**
	 * The button that has the focus as the dialog opens. It is the confirm button, or the cancel button
	 * where the confirm button is a `danger` one, so that nobody confirms that by accident. There is rarely
	 * a reason to say otherwise.
	 */
	overrideButtonFocus?: 'cancel' | 'confirm';
	/** Classes to add to the dialog's own. */
	class?: ClassValue;
	/**
	 * The width of the dialog, which is never wider than the window.
	 *
	 * @default 'medium'
	 */
	width?: DialogWidth;
	/**
	 * The height of the dialog, which is never higher than the window.
	 *
	 * @default 'auto'
	 */
	height?: DialogHeight;
	/** The message, which describes the dialog: what happens if the user confirms. */
	children?: Snippet;
	/** The dialog drawn, bound with `bind:ref`. */
	ref?: HTMLDialogElement | null;
};

/** What to ask with `useConfirm`: a ConfirmationDialog's props, with its message as `content`. */
export type ConfirmOptions = Omit<ConfirmationDialogProps, 'children' | 'onClose' | 'ref'> & {
	/** The message, which describes the dialog: what happens if the user confirms. */
	content: string | Snippet;
};
