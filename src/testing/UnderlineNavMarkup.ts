// Test helpers, outside the package: what Primer draws for an UnderlineNav, and how to compare it with what
// the port draws.
import { asDrawn as asDrawnList, asPorted as asPortedList } from './ActionListMarkup.js';
import markup from './UnderlineNavMarkup.json';

/** An item, with an icon or without, and its own props. */
export type UnderlineItemCase = { text: string; icon?: boolean; own?: Record<string, unknown> };

/** An UnderlineNav: its own props, its items, and the width of the box it is in. */
export type UnderlineCase = {
	own?: Record<string, unknown>;
	items: UnderlineItemCase[];
	/** The width in pixels. The ones of 400 have a menu, whose items the case is also about. */
	width?: number;
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `navs`, without the paths of its icons:
 * the navigation, and the menu for one that has it.
 */
export const primerMarkup: Record<string, { nav: string; menu?: string }> = markup;

const item = (text: string, own?: Record<string, unknown>): UnderlineItemCase => ({
	text,
	own: { href: `#${text.toLowerCase()}`, ...own }
});

const texts = ['Code', 'Issues', 'Actions', 'Security', 'Insights', 'Settings'];

// All of a width, so that it is the same ones that there is no room for in any font.
const wide = { style: 'width: 100px;' };
const narrow = (own: (text: string, index: number) => Record<string, unknown> = () => ({})) => ({
	width: 400,
	items: texts.map((text, index) => item(text, { ...wide, ...own(text, index) }))
});
const current = { 'aria-current': 'page' };

export const navs: Record<string, UnderlineCase> = {
	plain: { items: [item('Code', current), item('Issues'), item('Actions')] },
	'aria-current': {
		items: [
			item('Here', { 'aria-current': 'location' }),
			item('There', { 'aria-current': 'false' }),
			item('Elsewhere', { 'aria-current': false })
		]
	},
	counters: {
		items: [
			item('Code', { counter: 0 }),
			item('Issues', { ...current, counter: 12 }),
			item('Actions', { counter: '1.2K' }),
			item('Settings')
		]
	},
	'loading counters': {
		own: { loadingCounters: true },
		items: [item('Code'), item('Issues', { counter: 12 }), item('Actions', { counter: 0 })]
	},
	icons: { items: [{ ...item('Code', { ...current, counter: 12 }), icon: true }, item('Issues')] },
	'hidden icons': {
		own: { hideIconsBreakpoint: 'large' },
		items: [{ ...item('Code', current), icon: true }, item('Issues')]
	},
	'icons at any width': {
		own: { hideIconsBreakpoint: null },
		items: [{ ...item('Code'), icon: true }]
	},
	flush: { own: { variant: 'flush' }, items: [item('Code', current), item('Issues')] },
	attributes: {
		own: { class: 'mine', as: 'div' },
		items: [
			item('Code', {
				id: 'its',
				class: 'its',
				title: 'Its',
				target: '_blank',
				tabindex: 0,
				'data-x': 'x'
			}),
			item('Issues', { 'aria-hidden': 'true' })
		]
	},
	'a button': { items: [{ text: 'Code', own: { as: 'button', type: 'button' } }] },
	'no href': { items: [{ text: 'Code' }] },
	'a menu': narrow((_, index) => (index ? {} : current)),
	'the current item in the menu': narrow((_, index) => (index === 4 ? current : {})),
	'counters in the menu': narrow((_, index) => ({ counter: index * 11 })),
	'loading counters in the menu': {
		...narrow((_, index) => ({ counter: index })),
		own: { loadingCounters: true }
	},
	'attributes in the menu': narrow(() => ({ title: 'Its', target: '_blank', 'data-x': 'x' })),
	'only a menu': {
		width: 180,
		items: texts.slice(0, 2).map((text) => item(text, wide))
	}
};

/** The navigation drawn on the server. */
export const served: UnderlineCase = {
	own: { id: 'mine' },
	items: [
		{ ...item('Code', current), icon: true },
		item('Issues', { counter: 12, id: 'issues' }),
		{ text: 'Actions', own: { as: 'button' } }
	]
};

/** An UnderlineNav's own names, without a repeated one. */
const named = (html: string) =>
	html.replace(
		/ class="([^"]*)"/g,
		(_, names: string) => ` class="${[...new Set(names.split(' '))].sort().join(' ')}"`
	);

/**
 * Primer's markup as the port draws it. It leaves out the text it has a copy of in an attribute.
 */
export const asPorted = (html: string) =>
	named(
		asPortedList(
			html
				.replace(
					/prc-(?:UnderlineNav|components)-((?:Underline|Loading|More|Overflow|Wrap|Items)\w*)-[\w-]{5}(?=[ "])/g,
					'$1'
				)
				.replace(/ data-content="[^"]*"/g, '')
		)
	);

/** The port's markup, to compare with Primer's. It leaves out the copies of its texts in bold. */
export const asDrawn = (html: string) =>
	named(asDrawnList(html).replace(/<span aria-hidden="true" class="BoldCopy">[^<]*<\/span>/g, ''));
