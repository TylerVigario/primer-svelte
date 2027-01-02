// Test helpers, outside the package: what Primer draws for an ActionBar, and how to compare it with what the
// port draws.
import { asDrawn as asDrawnMenu, asPorted as asPortedMenu } from './ActionMenuMarkup.js';
import markup from './ActionBarMarkup.json';

/** An item of a menu, with an icon before or after its text, or a divider. */
export type BarMenuEntry =
	| { divider: true }
	| {
			text: string;
			leading?: boolean;
			trailing?: string;
			own?: Record<string, unknown>;
			items?: BarMenuEntry[];
	  };

/** What is in a bar: a button with an icon, one with text, a divider, a group or a menu. */
export type BarItem =
	| { icon: string; own?: Record<string, unknown> }
	| { text: string; leading?: boolean; own?: Record<string, unknown> }
	| { divider: true }
	| { group: BarItem[]; own?: Record<string, unknown> }
	| {
			menu: string;
			items: BarMenuEntry[];
			overflowIcon?: 'none' | 'other';
			own?: Record<string, unknown>;
	  };

/** An ActionBar: its own props, its items, and the width of the box it is in. */
export type BarCase = {
	own?: Record<string, unknown>;
	items: BarItem[];
	/** The width in pixels. */
	width?: number;
	/** The buttons and items to click, one after another, whose menus the case is about. */
	click?: string[];
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `bars`, without the paths of its icons: the
 * bar, and the menus for one that opens them.
 */
export const primerMarkup: Record<string, { bar: string; menus?: string[] }> = markup;

const icons = (...names: string[]) => names.map((icon): BarItem => ({ icon }));
const divider = { divider: true } as const;
const headings: BarItem = {
	menu: 'Headings',
	items: [
		{ text: 'Heading 1' },
		{ text: 'Heading 2', leading: true },
		divider,
		{ text: 'Remove', own: { variant: 'danger', disabled: true } }
	]
};
const more = ['More items'];

export const bars: Record<string, BarCase> = {
	icons: { items: icons('Bold', 'Italic', 'Code') },
	small: { own: { size: 'small' }, items: [...icons('Bold'), divider, { text: 'Save' }] },
	large: { own: { size: 'large' }, items: [...icons('Bold'), divider, { text: 'Save' }] },
	'no gap': { own: { gap: 'none' }, items: [...icons('Bold'), divider, ...icons('Code')] },
	flush: { own: { flush: true, class: 'mine' }, items: icons('Bold') },
	text: { items: [{ text: 'Save' }, { text: 'Find', leading: true, own: { count: 3 } }] },
	states: {
		items: [
			{ icon: 'Bold', own: { disabled: true } },
			{ text: 'Save', own: { disabled: true } },
			{ icon: 'Code', own: { inactive: true } },
			{ icon: 'Link', own: { size: 'small', class: 'its', id: 'link', title: 'Its' } }
		]
	},
	groups: { items: [{ group: icons('Bold', 'Italic') }, divider, { group: icons('Code') }] },
	menu: { items: [...icons('Bold'), headings] },
	'open menu': { items: [headings], click: ['Headings'] },
	'a menu with a submenu': {
		items: [{ menu: 'File', items: [{ text: 'Share', leading: true, items: headings.items }] }],
		click: ['File', 'Share']
	},
	'nothing in the menu': { width: 192, items: icons('Bold', 'Italic', 'Code', 'Link') },
	'some in the menu': {
		width: 152,
		items: icons('Bold', 'Italic', 'Code', 'Link', 'Quote'),
		click: more
	},
	'all in the menu': { width: 40, items: icons('Bold', 'Italic'), click: more },
	'a divider in the menu': {
		width: 152,
		items: [...icons('Bold', 'Italic', 'Code'), divider, ...icons('Link')],
		click: more
	},
	'a group in the menu': {
		width: 152,
		items: [...icons('Bold'), { group: icons('Italic', 'Code', 'Link') }, ...icons('Quote')],
		click: more
	},
	'states in the menu': {
		width: 72,
		items: [
			{ icon: 'Bold', own: { disabled: true } },
			{ text: 'Save', own: { inactive: true } },
			{ text: 'Find', own: { disabled: true, count: 3 } }
		],
		click: more
	},
	'a menu in the menu': { width: 72, items: [...icons('Bold'), headings], click: more },
	'a menu in the menu, open': {
		width: 72,
		items: [...icons('Bold'), { ...headings, overflowIcon: 'other' }],
		click: [...more, 'Headings']
	},
	'a menu in the menu, without an icon': {
		width: 72,
		items: [...icons('Bold'), { ...headings, overflowIcon: 'none' }],
		click: more
	}
};

/** The bar drawn on the server. */
export const served: BarCase = {
	own: { id: 'mine' },
	items: [...icons('Bold'), divider, { text: 'Save', leading: true }, { group: [headings] }]
};

/** Primer's markup as the port draws it. */
export const asPorted = (html: string) =>
	asPortedMenu(html.replace(/prc-ActionBar-(\w+)-[\w-]{5}(?=[ "])/g, '$1'));

/** The port's markup, to compare with Primer's. */
export const asDrawn = asDrawnMenu;
