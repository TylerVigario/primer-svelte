// Test helpers, outside the package: text inputs, what Primer draws for them, and how to compare it with
// what the port draws.
import { asDrawn as asDrawnButtons, asPorted as asPortedButtons } from './ButtonMarkup.js';
import markup from './TextInputMarkup.json';

export type TextInputCase = {
	/** Its own props. */
	own?: Record<string, unknown>;
	/** What is before its text: a search icon, or these words. */
	leading?: string;
	/** What is after its text: a search icon, or these words. */
	trailing?: string;
	/** Its action, with an icon unless it has a text. */
	action?: { text?: string; own?: Record<string, unknown> };
};

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `inputs`. */
export const primerMarkup: Record<string, string> = markup;

const search = { own: { 'aria-label': 'Search' } };
const sizes = ['small', 'medium', 'large'];

const each = <T extends string>(names: T[], of: (name: T) => Record<string, TextInputCase>) =>
	Object.assign({}, ...names.map(of)) as Record<string, TextInputCase>;

export const inputs: Record<string, TextInputCase> = {
	plain: {},
	attributes: {
		own: { id: 'mine', class: 'mine', name: 'name', placeholder: 'A name', title: 'Mine' }
	},
	'data-component': { own: { 'data-component': 'Mine' } },
	'a password': { own: { type: 'password', defaultValue: 'secret' } },
	'a value': { own: { value: 'Milk' } },
	'a default value': { own: { defaultValue: 'Milk' } },
	disabled: { own: { disabled: true }, leading: 'icon', trailing: 'kg' },
	required: { own: { required: true } },
	block: { own: { block: true } },
	contrast: { own: { contrast: true } },
	monospace: { own: { monospace: true } },
	widths: { own: { width: 300, minWidth: '10em', maxWidth: 400 } },
	error: { own: { validationStatus: 'error' } },
	success: { own: { validationStatus: 'success' } },
	'its own aria-invalid': { own: { validationStatus: 'error', 'aria-invalid': 'false' } },
	described: { own: { 'aria-describedby': 'note' }, leading: '$', trailing: 'kg' },
	'deprecated variant large': { own: { variant: 'large' } },
	...each(sizes, (size) => ({
		[size]: { own: { size } },
		[`${size}, with an icon first`]: { own: { size }, leading: 'icon' },
		[`${size}, with words last`]: { own: { size }, trailing: 'kg' },
		[`${size}, with both`]: { own: { size }, leading: '$', trailing: 'icon' },
		[`${size}, with an action`]: { own: { size }, action: search },
		[`${size}, with all`]: { own: { size }, leading: 'icon', trailing: 'kg', action: search },
		[`${size}, with an action with text`]: { own: { size }, action: { text: 'Clear' } }
	})),
	'an action with a described text': {
		action: { text: 'Clear', own: { 'aria-label': 'Clear the name' } }
	},
	'an action with attributes': {
		action: { own: { ...search.own, id: 'mine', class: 'mine', name: 'search', disabled: true } }
	},
	'an action of another variant': { action: { own: { ...search.own, variant: 'danger' } } },
	'may load': { own: { loading: false } },
	loading: { own: { loading: true } },
	'may load, with both': { own: { loading: false }, leading: 'icon', trailing: 'kg' },
	'loading, with one first': { own: { loading: true }, leading: 'Weight' },
	'loading, with one last': { own: { loading: true }, trailing: 'kg' },
	'loading, with both': { own: { loading: true }, leading: 'icon', trailing: 'kg' },
	'loading first': { own: { loading: true, loaderPosition: 'leading' } },
	'may load first': { own: { loading: false, loaderPosition: 'leading' } },
	'loading last, with both': {
		own: { loading: true, loaderPosition: 'trailing', loaderText: 'Loading the foods' },
		leading: 'icon',
		trailing: 'kg'
	},
	'loading, with an action': { own: { loading: true }, action: search },
	'a limit': { own: { characterLimit: 9 } },
	'a limit of one': { own: { characterLimit: 1 } },
	'a limit, with a value': { own: { characterLimit: 5, value: 'Milk' } },
	'at a limit': { own: { characterLimit: 4, defaultValue: 'Milk' } },
	'over a limit': { own: { characterLimit: 3, defaultValue: 'Milk' } },
	'over a limit, described': {
		own: { characterLimit: 2, value: 'Milk', 'aria-describedby': 'note', loading: true },
		leading: '$'
	}
};

/** Without what React and Svelte write in different ways: a value, an id, the end of a style, a space. */
const settled = (html: string) =>
	html
		.replace(/(?<=aria-describedby=")[^"]*/g, (ids) =>
			ids.replace(/\b(?:_r_\w+_|[cs]\d+(?:-[a-z-]+)?)(?= |$)/g, 'generated')
		)
		.replace(/\s+/g, ' ')
		.replace(/(<input[^>]*) value="[^"]*"/g, '$1')
		.replace(/;(?=")/g, '')
		.replace(/ (?=<|$)/g, '')
		.replace(/(?<=>) /g, '');

/**
 * Primer's markup as the port draws it: with spans for its divs, the rules of Primer's Text in the
 * count's own, no class for a tooltip, room for a spinner that may come, the app's description first, and the count in the description
 * once it is over.
 */
export const asPorted = (html: string) =>
	settled(
		asPortedButtons(
			html
				.replace(/prc-(?:TextInput|components)-([\w-]+)-[\w-]{5}(?=[ "])/g, '$1')
				.replace(
					/(?<=class=")CharacterCounter([^"]*) prc-Text-Text-[\w-]{5}/g,
					'CharacterCounter$1'
				)
				.replace(
					/<div class="(prc-src-InternalVisuallyHidden-[\w-]{5})">([^<]*)<\/div>/g,
					'<span class="$1"><span>$2</span></span>'
				)
				.replace(/(aria-describedby=")([^"]*) note(?=[ "])/, '$1note $2')
				.replace(/ ConditionalTooltip/g, '')
				.replace(
					/data-no-trailing-visual="true"(?=[^>]*>.*"TextInput.TrailingVisual")/,
					'data-trailing-visual="true"'
				)
				.replace(/<div class="(Box|Spinner\w+)"/g, '<span class="$1"')
				.replace(/<\/div>/g, '</span>')
				.replace(
					/aria-describedby="([^"]*)"(?=.*CharacterCounter--error)/,
					'aria-describedby="$1 _r_over_"'
				)
		)
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) =>
	settled(asDrawnButtons(html.replace(/(?<=[" ]c\d+)-[a-z-]+(?=[" ])/g, '')));
