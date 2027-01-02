// Test helpers, outside the package: what Primer draws for an Autocomplete, and how to compare it with what the
// port draws.
import { asDrawn as asDrawnMenu, asPorted as asPortedMenu } from './ActionMenuMarkup.js';
import markup from './AutocompleteMarkup.json';
import { asDrawn as asDrawnInput, asPorted as asPortedInput } from './TextInputMarkup.js';

/** What is in an Autocomplete, and the props of each of its parts. */
export type AutocompleteCase = {
	id?: string;
	items: {
		id: string;
		text: string;
		note?: string;
		disabled?: boolean;
		inactiveText?: string;
		loading?: boolean;
		size?: 'small' | 'medium' | 'large';
		variant?: 'default' | 'danger';
	}[];
	input?: Record<string, unknown>;
	overlay?: Record<string, unknown>;
	menu?: Record<string, unknown>;
	/** What of an item the app draws. */
	parts?: ('leadingVisual' | 'trailingVisual' | 'description' | 'children')[];
	/** Whether the menu has no overlay around it. */
	isAlone?: boolean;
};

const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
/** The items of Primer's own tests. */
export const items = [...numbers, 'twenty', 'twentyone'].map((text, index) => ({
	id: String(index < 8 ? index : index + 12),
	text
}));

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `autocompletes`, without the paths of its
 * icons: the field while it is closed and once it is open, and what opened.
 */
export const primerMarkup: Record<string, { closed: string; open: string; menu: string }> = markup;

const noted = items.map((item) => ({ ...item, note: `no. ${item.id}` }));
const [zero, one, two, three, four] = items;
const several = { selectionVariant: 'multiple' };

/** What is opened with a key: `t`, unless another is named. */
export const autocompletes: Record<string, AutocompleteCase & { ids?: string[]; key?: string }> = {
	'one choice': { items },
	'several choices': { items, menu: several, ids: ['2'] },
	'every item': { items, key: 'ArrowDown' },
	visuals: { items: noted, parts: ['leadingVisual', 'trailingVisual'] },
	'described, its own text': { items: noted, parts: ['description', 'children'], menu: several },
	states: {
		items: [
			{ ...zero, disabled: true },
			{ ...one, inactiveText: 'Not now' },
			{ ...two, loading: true },
			{ ...three, size: 'large' },
			{ ...four, variant: 'danger' }
		],
		key: 'ArrowDown'
	},
	'a new item': { items, menu: { addNewItem: { id: 'new', text: 'Add it' } } },
	'only a new item': { items, menu: { addNewItem: { id: 'new', text: 'Add it' } }, key: 'x' },
	'nothing found': { items, key: 'x' },
	'nothing to say': { items, menu: { emptyStateText: false }, key: 'x' },
	loading: { items: [], menu: { loading: true } },
	'its own overlay': { items, overlay: { width: 'medium', maxHeight: 'small', class: 'mine' } },
	'its own field': {
		items,
		input: { block: true, placeholder: 'Any', class: 'mine', size: 'large', disabled: false }
	},
	alone: { items, isAlone: true }
};

/** What the server test draws. */
export const served = autocompletes['several choices'];

/** Markup with each id numbered, and what refers to it: Primer's are an item's own, and the port's are made. */
function withIdsNumbered(html: string) {
	const ids = [...html.matchAll(/ id="([^"]*)"/g)].map(([, id]) => id);
	return html.replace(
		/ (id|aria-labelledby|aria-describedby|data-has-active-descendant|aria-activedescendant)="([^"]*)"/g,
		(_, name: string, value: string) => {
			const numbered = value.split(' ').map((id) => (ids.includes(id) ? ids.indexOf(id) : id));
			return ` ${name}="${numbered.join(' ')}"`;
		}
	);
}

/**
 * Primer's markup as the port draws it: with an id for what opens, and a list that says whether one can choose
 * several, and which is chosen where one can't.
 */
export const asPorted = (html: string) =>
	asPortedMenu(
		withIdsNumbered(
			html
				.replace(/prc-Autocomplete-Overlay-[\w-]{5}(?=[ "])/g, 'AutocompleteOverlay')
				.replace(/prc-Autocomplete-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
				.replace(/^(<div[^>]*>)?<span class="">/, '$1<span id="word-menu">')
				.replace(/<ul (?=.*aria-selected)/, '<ul aria-multiselectable="true" ')
				.replace(/<li (?![^>]*aria-selected)/g, '<li aria-selected="false" ')
				.replace(/(?<=<li[^>]*) tabindex="0"/g, ' tabindex="-1"')
		)
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => asDrawnMenu(withIdsNumbered(html));

/** A field's markup with one name for each item's id, as Primer's are an item's own, and the port's are made. */
const withItemUnnamed = (html: string) =>
	html.replace(/(?<=aria-activedescendant=")[^"]*/g, 'item');

/** Primer's field as the port draws it, which refers to what opens for as long as no list is there. */
export const asPortedField = (html: string, hasList: boolean) =>
	withItemUnnamed(
		asPortedInput(hasList ? html : html.replace(/(?<=")word-listbox(?=")/g, 'word-menu'))
	);

/** The port's field, to compare with Primer's. */
export const asDrawnField = (html: string) => withItemUnnamed(asDrawnInput(html));
