// Test helpers, outside the package: what Primer draws for a Breadcrumbs, and how to compare it with what the
// port draws.
import { asDrawn as asDrawnList, asPorted as asPortedList } from './ActionListMarkup.js';
import markup from './BreadcrumbsMarkup.json';

/** A crumb with its own props. */
export type CrumbCase = { text: string; own?: Record<string, unknown> };

/** A Breadcrumbs: its own props, its crumbs, and the width of the box it is in. */
export type BreadcrumbsCase = {
	own?: Record<string, unknown>;
	items: CrumbCase[];
	/** The width in pixels. */
	width?: number;
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `trails`, without the paths of its icons:
 * the breadcrumbs, and what the button opens for one that has it.
 */
export const primerMarkup: Record<string, { nav: string; menu?: string }> = markup;

const item = (text: string, own?: Record<string, unknown>): CrumbCase => ({
	text,
	own: { href: `#${text.toLowerCase()}`, ...own }
});

const texts = ['Home', 'Teams', 'Design', 'Reviews', 'Open', 'Today'];

// All of a width, so that it is the same ones that there is no room for in any font.
const wide = { style: 'width: 100px;' };
const trail = (
	count: number,
	own: (text: string, index: number) => Record<string, unknown> = (_, index) => ({
		selected: index === count - 1
	})
) => texts.slice(0, count).map((text, index) => item(text, { ...wide, ...own(text, index) }));

const menu = { overflow: 'menu' };
const root = { overflow: 'menu-with-root' };

export const trails: Record<string, BreadcrumbsCase> = {
	empty: { items: [] },
	plain: { items: [item('Home'), item('Teams'), item('Design', { selected: true })] },
	spacious: {
		own: { variant: 'spacious' },
		items: [item('Home'), item('Teams'), item('Design', { selected: true })]
	},
	'on more lines': { width: 250, items: trail(6) },
	'spacious on more lines': { width: 250, own: { variant: 'spacious' }, items: trail(6) },
	'aria-current': {
		items: [item('Home', { 'aria-current': 'location' }), item('Teams', { selected: false })]
	},
	attributes: {
		own: { class: 'mine', style: 'margin-top: 4px;' },
		items: [
			item('Home', { id: 'its', class: 'its', title: 'Its', target: '_blank', 'data-x': 'x' }),
			item('Teams', { class: 'its', selected: true })
		]
	},
	'a button': { items: [{ text: 'Home', own: { as: 'button', type: 'button' } }] },
	'no href': { items: [{ text: 'Home' }] },
	'a menu for none': { own: menu, items: trail(4) },
	'a menu for the fifth': { own: menu, items: trail(5) },
	'a menu for more': { own: menu, items: trail(6) },
	'a menu for all but one': { own: menu, width: 400, items: trail(6) },
	'a menu for one of two': { own: menu, width: 200, items: trail(2) },
	'a menu, spacious': { own: { ...menu, variant: 'spacious' }, items: trail(6) },
	'a menu after the root for none': { own: root, items: trail(4) },
	'a menu after the root': { own: root, items: trail(6) },
	'a menu after the root for more': { own: root, width: 420, items: trail(6) },
	'a menu for the root too': { own: root, width: 180, items: trail(3) },
	'a button in a menu': {
		own: menu,
		items: trail(5, () => ({ as: 'button', type: 'button', href: undefined }))
	},
	'attributes in a menu': {
		own: menu,
		items: trail(6, () => ({ class: 'its', title: 'Its', target: '_blank', 'data-x': 'x' }))
	}
};

/** The breadcrumbs drawn on the server. */
export const served: Record<string, BreadcrumbsCase> = {
	wrap: { own: { id: 'mine' }, items: [item('Home', { id: 'home' }), item('Teams')] },
	menu: { own: menu, items: trail(6) },
	'menu-with-root': { own: root, items: trail(6) },
	few: { own: menu, items: trail(2) },
	four: { own: menu, items: trail(4) }
};

/**
 * Primer's markup as the port draws it. The port's button doesn't say that it opens a menu, and says "item"
 * for one.
 */
export const asPorted = (html: string) =>
	asPortedList(
		html
			.replace(/prc-Breadcrumbs-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
			.replaceAll(' aria-haspopup="true"', '')
			.replaceAll('1 more breadcrumb items', '1 more breadcrumb item')
			.replace(/ data-index="\d+"/g, '')
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = asDrawnList;
