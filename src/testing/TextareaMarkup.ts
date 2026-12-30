// Test helpers, outside the package: textareas, what Primer draws for them, and how to compare it with what
// the port draws.
import {
	asDrawn as asDrawnInputs,
	asPorted as asPortedInputs,
	type TextInputCase
} from './TextInputMarkup.js';
import markup from './TextareaMarkup.json';

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `textareas`. */
export const primerMarkup: Record<string, string> = markup;

/** The props of each textarea. */
export const textareas: Record<string, NonNullable<TextInputCase['own']>> = {
	plain: {},
	attributes: {
		id: 'mine',
		class: 'mine',
		name: 'notes',
		placeholder: 'Anything else?',
		title: 'Mine',
		maxlength: 90
	},
	'data-component': { 'data-component': 'Mine' },
	'a value': { value: 'Milk\nCream' },
	'a default value': { defaultValue: 'Milk' },
	disabled: { disabled: true, defaultValue: 'Milk' },
	required: { required: true },
	block: { block: true },
	contrast: { contrast: true },
	error: { validationStatus: 'error' },
	success: { validationStatus: 'success' },
	'its own aria-invalid': { validationStatus: 'error', 'aria-invalid': 'false' },
	described: { 'aria-describedby': 'note' },
	'rows and cols': { rows: 3, cols: 50 },
	'no resizing': { resize: 'none' },
	'horizontal resizing': { resize: 'horizontal' },
	'vertical resizing': { resize: 'vertical' },
	heights: { minHeight: 80, maxHeight: 120 },
	'as high as its text, block': { autoSize: true, block: true, defaultValue: 'Milk\nCream' },
	'a limit': { characterLimit: 9 },
	'a limit of one': { characterLimit: 1 },
	'a limit, with a value': { characterLimit: 5, value: 'Milk' },
	'over a limit': { characterLimit: 3, defaultValue: 'Milk' },
	'over a limit, described': { characterLimit: 2, value: 'Milk', 'aria-describedby': 'note' }
};

/** Without the text in it, which React writes as its default value and Svelte doesn't. */
const emptied = (html: string) => html.replace(/(<textarea[^>]*>)[^<]*/, '$1');

/** Primer's markup as the port draws it, which differs from it as a text input's does. */
export const asPorted = (html: string) =>
	asPortedInputs(emptied(html).replace(/prc-Textarea-([\w-]+)-[\w-]{5}(?=[ "])/g, '$1'));

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => asDrawnInputs(emptied(html));
