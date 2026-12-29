// Test helpers, outside the package: dialogs, what Primer draws for them, and how to compare it with what
// the port draws.
import type { DialogButtonProps, DialogProps } from '../lib/Dialog/types.js';
import markup from './DialogMarkup.json';
import { asDrawn as asDrawnButtons, asPorted as asPortedButtons } from './ButtonMarkup.js';

export type DialogCase = {
	/** The Dialog's own props that aren't snippets. */
	own?: Partial<Omit<DialogProps, 'onClose'>>;
	/** How many paragraphs are in its body. */
	paragraphs?: number;
	/** Its footer's buttons. */
	buttons?: (Omit<DialogButtonProps, 'content'> & { content: string })[];
	/** The props of a header, a body and a footer of the app's. */
	header?: Record<string, unknown>;
	body?: Record<string, unknown>;
	footer?: Record<string, unknown>;
	/** The size of the window. */
	window?: [width: number, height: number];
};

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `dialogs`. */
export const primerMarkup: Record<string, string> = markup;

export const texts = {
	title: 'Rename the branch',
	subtitle: 'Links to the old name go to the new one.',
	paragraph: 'Anyone who can read this repository keeps the access that they have.'
};
const { title, subtitle } = texts;
const buttons: DialogCase['buttons'] = [
	{ content: 'Cancel' },
	{ content: 'Rename', buttonType: 'primary' }
];
const many = ['Close as completed', 'Close as not planned', 'Close as duplicate', 'Cancel'].map(
	(content) => ({ content })
);
const narrow: DialogCase['window'] = [400, 700];

export const dialogs: Record<string, DialogCase> = {
	'its title alone': { own: { title } },
	'a title and a subtitle': { own: { title, subtitle } },
	'a long title': {
		own: { title: Array(40).fill(title).join(', '), width: 'small' },
		window: [1000, 500]
	},
	'buttons in its footer': { own: { title }, buttons },
	'buttons of each kind': {
		own: { title },
		buttons: [
			{ content: 'One', buttonType: 'normal' },
			{ content: 'Two', buttonType: 'danger' },
			{ content: 'Three', disabled: true },
			{ content: 'Four', size: 'small', class: 'mine' }
		]
	},
	'an alert': { own: { title, role: 'alertdialog' }, buttons },
	small: { own: { title, width: 'small' }, buttons },
	medium: { own: { title, width: 'medium' }, buttons },
	large: { own: { title, width: 'large' }, buttons },
	'a width of its own': { own: { title, width: '40rem' }, buttons },
	'a width in pixels': { own: { title, width: 400 }, buttons },
	'too wide': { own: { title, width: 4000 }, buttons },
	'a small height': { own: { title, height: 'small' }, buttons },
	'a large height': { own: { title, height: 'large' }, buttons },
	'more than there is room for': { own: { title }, buttons, paragraphs: 40 },
	'more than there is room for, without a footer': { own: { title }, paragraphs: 40 },
	'at the left': { own: { title, position: 'left' }, buttons },
	'at the right': { own: { title, position: 'right' }, buttons, paragraphs: 40 },
	'at the top': { own: { title, align: 'top' }, buttons },
	'at the middle': { own: { title, align: 'center' }, buttons },
	'at the bottom': { own: { title, align: 'bottom' }, buttons },
	'narrow window': { own: { title, subtitle }, buttons, window: narrow },
	'narrow window, small': { own: { title, width: 'small', height: 'small' }, window: narrow },
	'narrow window, large': { own: { title, height: 'large' }, buttons, window: narrow },
	'narrow window, at the top': { own: { title, align: 'top' }, buttons, window: narrow },
	'narrow window, at the bottom': { own: { title, align: 'bottom' }, buttons, window: narrow },
	'narrow window, at the left': { own: { title, position: 'left' }, buttons, window: narrow },
	'narrow window, a sheet': {
		own: { title, align: 'top', position: { narrow: 'bottom', regular: 'center' } },
		buttons,
		window: narrow
	},
	'narrow window, a long sheet': {
		own: { title, position: { narrow: 'bottom', regular: 'right' } },
		buttons,
		paragraphs: 40,
		window: narrow
	},
	'narrow window, a sheet, or a side': {
		own: { title, width: 'small', position: { narrow: 'bottom', regular: 'right' } },
		buttons,
		window: narrow
	},
	'narrow window, all of it': {
		own: { title, width: 'small', align: 'bottom', position: { narrow: 'fullscreen' } },
		buttons,
		window: narrow
	},
	'narrow window, all of it, or a side': {
		own: { title, position: { narrow: 'fullscreen', regular: 'left' } },
		buttons,
		window: narrow
	},
	'narrow window, the middle, or a side': {
		own: { title, position: { narrow: 'center', regular: 'right' } },
		buttons,
		window: narrow
	},
	'little room': { own: { title }, buttons, paragraphs: 40, window: [400, 270] },
	'little room, with one place': {
		own: { title, position: 'center' },
		paragraphs: 40,
		window: [400, 270]
	},
	'many buttons': { own: { title, width: 'small' }, buttons: many, paragraphs: 40 },
	'many buttons, little room': {
		own: { title, width: 'small' },
		buttons: many,
		paragraphs: 40,
		window: [1000, 260]
	},
	'many buttons, a line of room': {
		own: { title, width: 'small' },
		buttons: many,
		paragraphs: 40,
		window: [1000, 290]
	},
	'attributes of its own': { own: { title, class: 'mine', style: 'opacity: 0.9;' } },
	'parts of the app': {
		header: { class: 'mine', 'data-kind': 'a' },
		body: { class: 'mine', 'data-kind': 'b' },
		footer: { class: 'mine', 'data-kind': 'c' }
	}
};

/**
 * Primer's markup as the port draws it: the dialog alone, as a dialog element, without a description where it
 * has no subtitle. A button at the start has the div it is in drawn as a span, as the port has around one
 * that is loading.
 */
export const asPorted = (html: string) => {
	const dialog = html.slice(html.indexOf('<div', 1)).replace(/<\/div>$/, '');
	const isDescribed = dialog.includes('data-component="Dialog.Subtitle"');
	const ported = dialog
		.replace(/^<div/, '<dialog')
		.replace(/<\/div>$/, '</dialog>')
		.replace(/prc-(?:Dialog|ScrollableRegion)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(isDescribed ? /(?!)/ : / aria-describedby="[^"]*"/, '')
		// What Primer's focus trap and focus zone write, and where its tooltip was.
		.replace(' data-focus-trap="active"', '')
		.replace(/<span class="sentinel"[^>]*><\/span>/g, '')
		.replace(/(<button data-component="Dialog.FooterButton"[^>]*) tabindex="-?\d"/g, '$1')
		.replace(/ style="--tooltip-[^"]*"/, '')
		.replace('data-direction="sw"', 'data-direction="s"');
	return asPortedButtons(`-${ported}`).slice(1);
};

/** The port's markup, to compare with Primer's: without what only a dialog element has, or its portals. */
export const asDrawn = (html: string) =>
	asDrawnButtons(html.replace(/(?<=")([cs]\d+)-(sub)?title(?=")/g, '$1'))
		.replace(/ open=""/, '')
		.replace(/<div class="DialogPortals"><\/div>/, '')
		.replace(/(?<=>)\s+(?=<)/g, '');
