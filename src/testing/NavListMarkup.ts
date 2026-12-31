// Test helpers, outside the package: what Primer draws for a NavList, and how to compare it with what the
// port draws.
import { asDrawn as asDrawnList, asPorted as asPortedList, type Part } from './ActionListMarkup.js';
import markup from './NavListMarkup.json';

/** An item, with its own props, what is in it and, in `sub`, the items inside it. */
export type NavItemCase = Part & {
	leading?: Part;
	description?: Part;
	trailing?: Part;
	action?: Part & { icon?: boolean };
	sub?: NavItemCase[];
};

/** What a button shows more of. An item's icons are the page's, or else it has none. */
export type ExpandCase = {
	expand: {
		text: string;
		leading?: boolean;
		trailing?: boolean;
		action?: Part & { icon?: boolean };
		own?: Record<string, unknown>;
	}[];
	own?: Record<string, unknown>;
};

/** A group of items, with a heading if it has one. */
export type NavGroupCase = {
	group: (NavItemCase | ExpandCase)[];
	heading?: Part;
	own?: Record<string, unknown>;
};

export type NavEntry =
	NavItemCase | ExpandCase | NavGroupCase | { divider: Record<string, unknown> };

/** A NavList: its own props, its heading if it has one, and what is in it. */
export type NavCase = {
	own?: Record<string, unknown>;
	heading?: Part;
	items: NavEntry[];
	/** The buttons to click once it is drawn, by their texts. */
	clicks?: string[];
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `navs`, without the paths of its icons.
 */
export const primerMarkup: Record<string, string> = markup;

const icon: Part = {};
const count: Part = { text: '12' };
const beside: Part = { text: 'beside' };
const below: Part = { text: 'below', own: { variant: 'block' } };

const link = (text: string, own?: Record<string, unknown>): NavItemCase => ({
	text,
	own: { href: `#${text.toLowerCase()}`, ...own }
});
const [home, foods, recipes] = ['Home', 'Foods', 'Recipes'].map((text) => link(text));
const current = (text: string) => link(text, { 'aria-current': 'page' });
const section = (text: string, sub: NavItemCase[], own?: Record<string, unknown>) => ({
	text,
	own,
	sub
});
const opened = { defaultOpen: true };

const more = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((text) => ({
	text,
	own: { href: `#${text}` }
}));

export const navs: Record<string, NavCase> = {
	empty: { items: [] },
	plain: { items: [home, foods] },
	attributes: {
		own: { id: 'mine', class: 'mine', title: 'Mine', 'aria-label': 'Main', 'data-x': 'x' },
		items: [link('Home', { class: 'its', title: 'Its', 'data-x': 'x', target: '_blank' })]
	},
	'labelled by another': { own: { 'aria-labelledby': 'other' }, items: [home] },
	current: {
		items: [
			current('Home'),
			link('Foods', { 'aria-current': 'location' }),
			link('Recipes', { 'aria-current': true }),
			link('Labels', { 'aria-current': 'false' }),
			link('Setup', { 'aria-current': false })
		]
	},
	'without an href': { items: [{ text: 'Home' }] },
	parts: {
		items: [
			{ ...home, leading: icon },
			{ ...foods, trailing: count },
			{ ...recipes, leading: icon, description: beside, trailing: icon },
			{ ...current('Labels'), leading: icon, description: below, trailing: count },
			link('A label that is far too long for the width that the navigation has got')
		]
	},
	states: {
		items: [
			{ ...link('Home', { inactiveText: 'Not now' }), leading: icon, trailing: count },
			link('Foods', { inactiveText: 'Not now', tooltipText: 'A tip' }),
			link('Recipes', { variant: 'danger' }),
			link('Labels', { size: 'large' })
		]
	},
	actions: {
		items: [
			{ ...home, action: { icon: true, own: { label: 'Pin' } } },
			{ ...current('Foods'), trailing: count, action: { own: { label: 'Pin' } } }
		]
	},
	tooltips: {
		items: [
			link('Home', { tooltipText: 'A tip' }),
			{ ...current('Foods'), description: beside },
			{
				...link('Recipes', { tooltipText: 'A tip' }),
				description: beside,
				action: { icon: true, own: { label: 'Pin' } }
			},
			section('Labels', [home], { tooltipText: 'A tip' })
		]
	},
	dividers: { items: [home, { divider: {} }, foods, { divider: { class: 'mine' } }, recipes] },
	closed: { items: [home, section('Foods', [link('List'), link('New')]), recipes] },
	open: { items: [home, section('Foods', [link('List'), link('New')], opened), recipes] },
	'open for its current item': {
		items: [home, section('Foods', [link('List'), current('New')]), recipes]
	},
	'closed around its current item': {
		items: [
			home,
			section('Foods', [link('List'), section('Drinks', [current('Tea'), link('Milk')])]),
			section('Recipes', [section('Baking', [current('Bread')])])
		],
		clicks: ['Foods', 'Baking']
	},
	'parts of a section': {
		items: [
			{ ...section('Foods', [link('List')], opened), leading: icon, description: beside },
			{
				...section('Recipes', [
					{ ...link('List'), leading: icon, description: below, trailing: count },
					{ ...link('New'), action: { icon: true, own: { label: 'Pin' } } }
				]),
				own: opened,
				leading: icon,
				description: below
			}
		]
	},
	'four levels': {
		items: [
			section('One', [
				link('In one'),
				section('Two', [
					link('In two'),
					section('Three', [
						link('In three'),
						section('Four', [current('In four'), { ...link('With an icon'), leading: icon }])
					])
				])
			])
		]
	},
	'a heading': {
		heading: { text: 'Main' },
		items: [home, { group: [foods], own: { title: 'More' } }]
	},
	'a heading of its own': {
		heading: { text: 'Main', own: { as: 'h3', class: 'mine', id: 'mine', title: 'Mine' } },
		items: [home, { group: [foods], own: { title: 'More' } }]
	},
	'a hidden heading': {
		own: { 'aria-label': 'Mine' },
		heading: { text: 'Main', own: { visuallyHidden: true } },
		items: [home]
	},
	groups: {
		items: [
			home,
			{ group: [foods, section('Recipes', [link('List')], opened)], own: { title: 'Data' } },
			{ group: [link('Labels')], own: { title: 'Print', hideDivider: true, class: 'mine' } },
			{ group: [link('Setup')], own: { id: 'setup', title: 'Setup' } }
		]
	},
	'headings of groups': {
		items: [
			{ heading: { html: '<a href="#all">All data</a>' }, group: [foods], own: { title: 'Data' } },
			{
				heading: {
					text: 'Print',
					own: { as: 'h2', variant: 'filled', auxiliaryText: 'ready', class: 'mine', title: 'Mine' }
				},
				group: [link('Labels')]
			}
		]
	},
	'more to show': {
		items: [home, { expand: more }, { group: [foods, { expand: more, own: { label: 'More' } }] }]
	},
	'more shown': {
		items: [home, { expand: more.slice(0, 2) }],
		clicks: ['Show more']
	},
	'a page more': { items: [{ expand: more, own: { pages: 3 } }], clicks: ['Show more'] },
	'two pages more': {
		items: [{ expand: more, own: { pages: 3, class: 'mine' } }],
		clicks: ['Show more', 'Show more']
	},
	'more with parts': {
		items: [
			{
				expand: [
					{
						...more[0],
						leading: true,
						trailing: true,
						action: { icon: true, own: { label: 'Pin' } }
					},
					{ ...more[1], own: { href: '#two', 'aria-current': 'page' } },
					{ ...more[2], action: { own: { label: 'Pin' } } }
				]
			}
		],
		clicks: ['Show more']
	}
};

/** The button of `root` with a text of `text`. */
export const buttonOf = (root: ParentNode, text: string) =>
	[...root.querySelectorAll('button')].find(
		(button) => button.querySelector('[id$="--label"]')?.textContent === text
	)!;

/** The navigation drawn on the server: the current item is two sections deep. */
export const served: NavCase = {
	heading: { text: 'Main', own: { as: 'h3' } },
	items: [
		{ ...home, leading: icon },
		{
			...section('Foods', [
				link('List'),
				{ ...section('Drinks', [current('Tea'), link('Milk')]), trailing: count }
			]),
			leading: icon
		},
		section('Recipes', [link('Bread')]),
		{
			group: [link('Labels', { tooltipText: 'A tip' }), { expand: more, own: { pages: 2 } }],
			own: { title: 'Print' }
		}
	]
};

const parts = 'ExpandIcon|SubGroup';

// An id a part has from another, with its place in the page.
const settled = (html: string) =>
	html
		.replace(
			/(?<=[" ])(?:_r_\w+_|[cs]\d+|generated)(?:-sub-nav|-heading|--tooltip)?(?=[" -])/g,
			'generated'
		)
		.replace(
			/ class="([^"]*)"/g,
			(_, names: string) => ` class="${names.split(' ').sort().join(' ')}"`
		);

/**
 * Primer's markup as the port draws it. It leaves out how deep an item is, which of them is to have the focus,
 * and the `as` that Primer has as an attribute of the "Show more" button.
 */
export const asPorted = (html: string) =>
	settled(
		asPortedList(
			html
				.replace(new RegExp(`prc-ActionList-(${parts})-[\\w-]{5}(?=[ "])`, 'g'), '$1')
				.replace(/prc-NavList-(\w+)-[\w-]{5}(?=[ "])/g, 'NavList$1')
				.replace(/ style="--subitem-depth: \d;"/g, '')
				.replace(/ data-expand-focus-target="[^"]*"/g, '')
				.replaceAll(' as="button"', '')
		)
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => settled(asDrawnList(html));
