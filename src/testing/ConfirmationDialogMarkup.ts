// Test helpers, outside the package: confirmation dialogs, what Primer draws for them, and how to compare it
// with what the port draws.
import type { ConfirmationDialogProps } from '../lib/ConfirmationDialog/types.js';
import markup from './ConfirmationDialogMarkup.json';
import { asDrawn as asDrawnDialog, asPorted as asPortedDialog } from './DialogMarkup.js';

export type ConfirmationDialogCase = {
	/** The dialog's own props that aren't snippets, but for its title. */
	own?: Partial<Omit<ConfirmationDialogProps, 'children' | 'onClose' | 'ref' | 'title'>>;
	/** Whether it has no message. */
	isBare?: boolean;
};

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `confirmations`. */
export const primerMarkup: Record<string, string> = markup;

export const texts = {
	title: 'Delete the branch?',
	message: 'The commits that are only in it are lost.'
};

export const confirmations: Record<string, ConfirmationDialogCase> = {
	'a title and a message': {},
	'no message': { isBare: true },
	'a primary button': { own: { confirmButtonType: 'primary' } },
	'a danger button': { own: { confirmButtonType: 'danger' } },
	'a normal button': { own: { confirmButtonType: 'normal' } },
	'buttons with words of their own': {
		own: { cancelButtonContent: 'Keep it', confirmButtonContent: 'Delete' }
	},
	'a confirm button that loads': { own: { confirmButtonLoading: true } },
	'a cancel button that loads': { own: { cancelButtonLoading: true } },
	'the cancel button focused': { own: { overrideButtonFocus: 'cancel' } },
	'the confirm button focused': {
		own: { confirmButtonType: 'danger', overrideButtonFocus: 'confirm' }
	},
	small: { own: { width: 'small' } },
	xlarge: { own: { width: 'xlarge' } },
	'a width in pixels': { own: { width: 400 } },
	'a small height': { own: { height: 'small' } },
	'a class of its own': { own: { class: 'mine' } }
};

// The ids that a button's own is part of.
const withPlainIds = (html: string) =>
	html.replace(/(?<=")(?:_r_\w+_|[cs]\d+)-(?=(label|loading-announcement)")/g, 'generated-');

/**
 * Primer's markup as the port draws it: with a span around a button that can load, and with its footer's
 * buttons in lines where there is little above them.
 */
export const asPorted = (html: string) =>
	asPortedDialog(
		withPlainIds(html)
			.replace(/<div( id="[\w-]+-loading-announcement">[^<]*)<\/div>/g, '<span$1</span>')
			.replace(
				/<div( data-loading-wrapper="true">.*?)<\/div>/g,
				'<span class="ConditionalWrapper"$1</span>'
			)
			.replace(/(?<=<button [^>]*"Dialog\.FooterButton"[^>]*) tabindex="-?\d"/g, '')
			.replace('data-footer-button-layout="scroll"', 'data-footer-button-layout="wrap"')
	);

/**
 * The port's markup, to compare with Primer's: without what has its message describe it and the text of its
 * buttons go on in lines, the attribute that has the browser focus a button, or where it says that a button is
 * loading.
 */
export const asDrawn = (html: string) => {
	const described = / aria-describedby="([^"]+)"/.exec(html.slice(0, html.indexOf('>')));
	const plain = described
		? html.replace(described[0], '').replace(` id="${described[1]}"`, '')
		: html;
	return asDrawnDialog(
		withPlainIds(plain)
			.replace(' autofocus=""', '')
			.replace(/ data-label-wrap="true"/g, '')
			.replace(/<live-region>.*<\/live-region>/, '')
	);
};
