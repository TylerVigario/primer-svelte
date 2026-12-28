// Test helpers, outside the package: menus, what Primer draws for them, and how to compare it with what
// the port draws.
import { asDrawn as asDrawnList, asPorted as asPortedList } from './ActionListMarkup.js';
import markup from './ActionMenuMarkup.json';
import { asDrawn as asDrawnOverlay, asPorted as asPortedOverlay } from './OverlayMarkup.js';

/** What is in a menu: an item, a divider or a group of items. */
export type Entry =
	| { divider: true }
	| { group: string; items: Entry[]; own?: Record<string, unknown> }
	| {
			text: string;
			own?: Record<string, unknown>;
			link?: boolean;
			/** What is in the submenu it opens. */
			sub?: Entry[];
			/** Props of that submenu's overlay. */
			overlay?: Record<string, unknown>;
	  };

/** A menu between two buttons of a page. */
export type MenuCase = {
	items: Entry[];
	/** What opens it: its own button, one in a tooltip, an icon button, a plain button named by a tooltip, an item of a list, or the app. */
	opener?: 'button' | 'tooltip' | 'icon' | 'icon in tooltip' | 'item' | 'none';
	text?: string;
	button?: Record<string, unknown>;
	anchorId?: string;
	overlay?: Record<string, unknown>;
	list?: Record<string, unknown>;
	/** Whether the page is narrow, at 375 pixels. */
	narrow?: boolean;
	closed?: boolean;
	/** A heading in its list. */
	heading?: string;
	/** The items to click once it is open, each in the menu that the one before it opens. */
	click?: string[];
};

/**
 * The markup Primer React 38.50.0 has drawn in Chromium for each case in `menus`: what opens it, and each
 * overlay that is open.
 */
export const primerMarkup: Record<string, { anchor: string; overlays: string[] }> = markup;

export const items = (...texts: string[]) => texts.map((text) => ({ text }));
const three = items('Cut', 'Copy', 'Paste');

export const nested: Entry[] = [
	...items('Cut', 'Copy'),
	{
		text: 'Paste special',
		sub: [...items('Plain', 'Formulas'), { text: 'Paste from', sub: items('Clipboard', 'History') }]
	},
	...items('Undo')
];

const chosen = (...selected: boolean[]) =>
	selected.map((own, index) => ({ ...three[index], own: { selected: own } }));
const fullscreen = { variant: { narrow: 'fullscreen', regular: 'anchored' } };

export const menus: Record<string, MenuCase> = {
	plain: { items: three },
	closed: { items: three, closed: true },
	'a button of its own': {
		items: three,
		closed: true,
		button: { id: 'edit', class: 'mine', size: 'small', variant: 'invisible', 'data-mine': 'yes' }
	},
	'a button that says it opens a dialog': {
		items: three,
		button: { 'aria-haspopup': 'dialog', 'aria-expanded': false }
	},
	'a link for a button': { items: three, closed: true, button: { as: 'a', href: '#edit' } },
	'a block button': { items: three, closed: true, button: { block: true, disabled: true } },
	'a named button': { items: three, button: { id: 'edit' } },
	'in a tooltip': { items: three, opener: 'tooltip' },
	'an icon button': { items: three, opener: 'icon' },
	'an icon button with an id': { items: three, opener: 'icon', anchorId: 'more' },
	'named by a tooltip': { items: three, opener: 'icon in tooltip' },
	'one is chosen': { items: chosen(true, false, false), list: { selectionVariant: 'single' } },
	'several are chosen': {
		items: chosen(true, false, true),
		list: { selectionVariant: 'multiple' }
	},
	'an option is chosen': {
		items: [{ text: 'Cut', own: { role: 'option', selected: true } }],
		list: { selectionVariant: 'single' }
	},
	'groups and links': {
		items: [
			{ group: 'Text', items: three },
			{ divider: true },
			{ text: 'Help', link: true, own: { href: '#help' } },
			{ text: 'Delete', own: { variant: 'danger' } }
		]
	},
	'items that do nothing': {
		items: [
			{ text: 'Cut', own: { disabled: true } },
			{ text: 'Copy', own: { inactiveText: 'Not now' } },
			{ text: 'Paste', own: { loading: true } }
		]
	},
	'a shortcut of its own': {
		items: [{ text: 'Cut', own: { 'aria-keyshortcuts': 'x' } }, ...items('Copy')]
	},
	submenu: { items: nested },
	'a submenu that is chosen': {
		items: [{ text: 'More', sub: three, own: { selected: true } }, ...chosen(false)],
		list: { selectionVariant: 'single' }
	},
	'open submenu': { items: nested, click: ['Paste special'] },
	'open submenus': { items: nested, click: ['Paste special', 'Paste from'] },
	'overlay props': {
		items: three,
		overlay: {
			width: 'medium',
			height: 'small',
			maxHeight: 'medium',
			overflow: 'scroll',
			class: 'mine',
			id: 'menu',
			'aria-labelledby': 'mine'
		}
	},
	...Object.fromEntries(
		['auto', 'hidden', 'visible'].map((overflow) => [
			`${overflow} overflow`,
			{ items: three, overlay: { overflow } }
		])
	),
	...Object.fromEntries(
		['xsmall', 'small', 'large', 'xlarge', 'fit-content'].map((maxHeight) => [
			`at most ${maxHeight}`,
			{ items: three, overlay: { maxHeight } }
		])
	),
	'at the end, above': { items: three, overlay: { align: 'end', side: 'outside-top' } },
	narrow: { items: three, narrow: true },
	fullscreen: { items: three, narrow: true, overlay: fullscreen }
};

/** Where it is follows how large a font draws the button and the items. Primer's tooltip has been shown. */
const placed = (html: string) =>
	html
		.replace(/ style="[^"]*--tooltip-top[^"]*"/g, '')
		.replace(/(?<=--(?:top|left): )-?[\d.]+px/g, 'placed')
		.replace(/ data-focus-trap="\w+"/g, '');

/**
 * Primer's markup as the port draws it. A list's has a div it starts with drawn as a span, as the port has
 * around a loading button, which an overlay isn't.
 */
export const asPorted = (html: string) =>
	placed(
		asPortedOverlay(
			asPortedList(
				`-${html.replace(/prc-(?:ActionMenu|AnchoredOverlay|Overlay)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')}`
			).slice(1)
		)
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => placed(asDrawnOverlay(asDrawnList(html)));
