// Test helpers, outside the package: what Primer draws for an ActionList, and how to compare it with what
// the port draws.
import markup from './ActionListMarkup.json';
import { asDrawn as buttonAsDrawn, asPorted as buttonAsPorted } from './ButtonMarkup.js';

/** A part: its own props, and its text or its markup, or else an icon. */
export type Part = { text?: string; html?: string; own?: Record<string, unknown> };

/** An item, or a LinkItem if `link`, with its own props and what is in it. */
export type ItemCase = Part & {
	link?: boolean;
	leading?: Part;
	description?: Part;
	trailing?: Part;
	action?: Part & { icon?: boolean };
};

/** A group of items, with a heading if it has one. */
export type GroupCase = { group: ItemCase[]; heading?: Part; own?: Record<string, unknown> };

export type Entry = ItemCase | GroupCase | { divider: Record<string, unknown> };

/** A list: its own props, its heading if it has one, and what is in it. */
export type ListCase = { own?: Record<string, unknown>; heading?: Part; items: Entry[] };

/** The markup Primer React 38.50.0 draws in Chromium for each case in `lists`, without the paths of its icons. */
export const primerMarkup: Record<string, string> = markup;

const [one, two, three] = ['One', 'Two', 'Three'].map((text): ItemCase => ({ text }));
const icon: Part = {};
const count: Part = { text: '12' };
const beside: Part = { text: 'beside' };
const below: Part = { text: 'below', own: { variant: 'block' } };
const divider = { divider: {} };
const having = (own: Record<string, unknown>, ...items: ItemCase[]) =>
	items.map((item) => ({ ...item, own: { ...item.own, ...own } }));
const [oneOn, twoOff] = [...having({ selected: true }, one), ...having({ selected: false }, two)];

const full: ItemCase = { text: 'Full', leading: icon, description: beside, trailing: count };
const fullBelow: ItemCase = { ...full, description: below };
const states: ItemCase[] = [
	...having({ disabled: true }, full),
	...having({ active: true }, full),
	...having({ variant: 'danger' }, full, fullBelow),
	...having({ variant: 'danger', disabled: true }, full)
];

const listbox = { role: 'listbox', 'aria-label': 'Foods' };
const single = { ...listbox, selectionVariant: 'single' };
const multiple = { ...listbox, selectionVariant: 'multiple', 'aria-multiselectable': true };

export const lists: Record<string, ListCase> = {
	empty: { items: [] },
	plain: { items: [one, two] },
	attributes: {
		own: { id: 'mine', class: 'mine', title: 'Mine', 'aria-label': 'Foods' },
		items: having({ id: 'its', class: 'its', title: 'Its', 'data-x': 'x' }, one)
	},
	'data-component': { own: { 'data-component': 'Mine' }, items: [one] },
	'as an ol': { own: { as: 'ol' }, items: [one, two] },
	'horizontal-inset': { own: { variant: 'horizontal-inset' }, items: [one, full] },
	'full width': { own: { variant: 'full' }, items: [one, full] },
	dividers: { own: { showDividers: true }, items: [one, two, divider, three, fullBelow] },
	'a divider': {
		items: [divider, one, { divider: { class: 'mine', style: 'margin: 0px;' } }, two]
	},
	parts: {
		items: [
			{ ...one, leading: icon },
			{ ...one, trailing: count },
			{ ...one, leading: icon, trailing: icon },
			{ text: 'A label that is far too long for the width that the list has got' }
		]
	},
	'described beside': { items: [{ ...one, description: beside }, full] },
	'described below': {
		items: [
			{ ...one, description: { ...below, own: { variant: 'block', truncate: true } } },
			fullBelow
		]
	},
	'described in part': { items: [one, { ...two, description: beside }, fullBelow] },
	'part attributes': {
		items: [
			{
				...one,
				leading: { own: { class: 'mine', title: 'Mine' } },
				description: { text: 'beside', own: { class: 'mine', style: 'color: red;' } },
				trailing: { text: '12', own: { class: 'mine', title: 'Mine' } }
			}
		]
	},
	sizes: {
		items: ['small', 'medium', 'large'].flatMap((size) => having({ size }, one, fullBelow))
	},
	states: { items: states },
	'loading leading': {
		items: having({ loading: true }, { ...one, leading: icon, trailing: count })
	},
	'loading trailing': { items: having({ loading: true }, one, { ...two, description: beside }) },
	'loading danger': {
		items: having({ loading: true, variant: 'danger' }, { ...one, leading: icon })
	},
	'inactive leading': {
		items: having({ inactiveText: 'Not now' }, { ...one, leading: icon, trailing: count })
	},
	'inactive danger': {
		items: having({ inactiveText: 'Not now', variant: 'danger' }, full, fullBelow)
	},
	'inactive trailing': { items: having({ inactiveText: 'Not now', loading: true }, one, two) },
	links: {
		items: [
			...having({ href: '#a' }, { ...one, link: true }, { ...full, link: true }),
			...having(
				{ href: '#a', active: true, 'aria-current': 'page', target: '_blank', class: 'mine' },
				{ ...two, link: true }
			),
			...having({ href: '#a', inactiveText: 'Not now' }, { ...three, link: true }),
			...having({ href: '#a', variant: 'danger', size: 'large' }, { ...three, link: true })
		]
	},
	actions: {
		items: [
			{ ...one, action: { icon: true, own: { label: 'Pin' } } },
			{ ...full, action: { own: { label: 'Pin' } } },
			{ ...two, action: { own: { label: 'Pin', class: 'mine', style: 'color: red;' } } },
			{ ...two, link: true, own: { href: '#a' }, action: { own: { label: 'Pin' } } },
			{ ...three, action: { own: { label: 'Pin', as: 'a', href: '#pin' } } },
			{ ...three, action: { icon: true, own: { label: 'Pin', as: 'a', href: '#pin' } } }
		]
	},
	'actions not drawn': {
		items: [
			...having({ loading: true }, { ...one, action: { own: { label: 'Pin' } } }),
			...having({ inactiveText: 'Not now' }, { ...two, action: { own: { label: 'Pin' } } })
		]
	},
	'actions loading': {
		items: [
			{ ...fullBelow, action: { own: { label: 'Pin', loading: true, id: 'mine' } } },
			{ ...one, action: { icon: true, own: { label: 'Pin', loading: true, id: 'mine' } } },
			{ ...one, action: { own: { label: 'Pin', loading: false } } }
		]
	},
	single: { own: single, items: [oneOn, twoOff] },
	multiple: {
		own: multiple,
		items: [oneOn, twoOff, ...having({ disabled: true }, oneOn, twoOff), full].map((item) => ({
			...item,
			own: { selected: false, ...item.own }
		}))
	},
	radio: {
		own: { ...listbox, selectionVariant: 'radio' },
		items: [oneOn, twoOff, ...having({ disabled: true }, oneOn, twoOff)]
	},
	'single with states': {
		own: single,
		items: [
			...having({ selected: true }, ...states),
			...having({ selected: false, inactiveText: 'Not now' }, two, fullBelow),
			...having({ selected: false, loading: true }, three)
		]
	},
	'single in a menu': {
		own: { role: 'menu', selectionVariant: 'multiple', 'aria-label': 'Foods' },
		items: having({ role: 'menuitemcheckbox' }, oneOn, twoOff)
	},
	'options of their own': {
		own: listbox,
		items: having({ role: 'option' }, one, full)
	},
	tabs: { own: { role: 'tablist' }, items: [one, two] },
	tree: { own: { role: 'tree' }, items: having({ role: 'treeitem' }, one) },
	'a heading': { heading: { text: 'Foods', own: { as: 'h2' } }, items: [one] },
	'a heading of its own': {
		own: { variant: 'full' },
		heading: { text: 'Foods', own: { as: 'h3', size: 'small', class: 'mine', title: 'Mine' } },
		items: [one]
	},
	'a hidden heading': {
		own: { variant: 'horizontal-inset' },
		heading: { text: 'Foods', own: { as: 'h2', visuallyHidden: true } },
		items: [one]
	},
	groups: {
		items: [
			one,
			{ heading: { text: 'Dairy', own: { as: 'h3' } }, group: [one, two] },
			{ own: { class: 'mine', id: 'mine' }, group: [three] },
			{
				heading: { text: 'Fruit', own: { as: 'h4', variant: 'filled', auxiliaryText: 'fresh' } },
				group: [full]
			}
		]
	},
	'groups in a listbox': {
		own: single,
		items: [
			{ heading: { text: 'Dairy', own: { class: 'mine', title: 'Mine' } }, group: [oneOn, twoOff] },
			{
				heading: { text: 'Fruit', own: { variant: 'filled', auxiliaryText: 'fresh' } },
				own: { selectionVariant: 'multiple' },
				group: [oneOn, twoOff]
			}
		]
	}
};

/** The list drawn on the server, with ids of its headings' own. */
export const served: ListCase = {
	heading: { text: 'Foods', own: { as: 'h2', id: 'foods' } },
	items: [
		full,
		...having({ inactiveText: 'Not now' }, { ...one, leading: icon }),
		...having({ loading: true }, two),
		{ ...three, link: true, own: { href: '#a' }, trailing: { text: '3', own: { id: 'count' } } },
		divider,
		{
			heading: { text: 'Dairy', own: { as: 'h3', id: 'dairy' } },
			group: [{ ...fullBelow, action: { icon: true, own: { label: 'Pin' } } }]
		}
	]
};

const parts =
	'ActionList|ActionListContent|ActionListItem|ActionListSubContent|Description|Divider|InactiveButtonReset|InactiveButtonWrap|InactiveWarning|ItemDescriptionWrap|ItemLabel|LeadingAction|LeadingVisual|MultiSelectCheckbox|SingleSelectCheckmark|Spacer|TrailingAction|TrailingActionButton|TrailingVisual|VisualWrap|Group|GroupHeading|GroupHeadingWrap|GroupList|ActionListHeader';

// Ids differ from one drawing to the next, classes can be in any order, and the spaces between what a list
// holds aren't shown.
const settled = (html: string) =>
	html
		.replace(/(?<=[" ])(?:_r_\w+_|[cs]\d+)(?:-heading)?(?=["-])/g, 'generated')
		.replace(
			/ class="([^"]*)"/g,
			(_, names: string) => ` class="${names.split(' ').sort().join(' ')}"`
		)
		.replace(/>\s+</g, '><')
		.trim();

/**
 * Primer's markup as the port draws it: a description's variant on the description, a group in a menu or a
 * listbox named by its heading's id, and classes for the colors of what is disabled or inactive.
 */
export function asPorted(html: string) {
	const named = html
		.replace(new RegExp(`prc-ActionList-(${parts})-[\\w-]{5}(?=[ "])`, 'g'), '$1')
		.replace(/prc-(?:Heading|Link|Checkbox|Radio)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/--(?:inline|block)-description(?=[" ])/g, '--description')
		.replace(
			/ data-description-variant="(\w+)"(.*?data-component="ActionList.Description")/g,
			'$2 data-variant="$1"'
		)
		.replace(/<div( id="[\w-]+-loading-announcement">[^<]*)<\/div>/g, '<span$1</span>')
		.replace(/<div( data-loading-wrapper="true">.*?)<\/div>/g, '<span$1</span>')
		.replaceAll(
			'<span data-loading-wrapper',
			'<span class="ConditionalWrapper" data-loading-wrapper'
		)
		.replace(/ checked=""/g, '')
		.replace(/<ul( role="group")? aria-label="[^"]*"/g, '<ul$1 aria-labelledby="_r_0_"')
		.replace(/<li[^>]*>/g, (tag) => {
			const colors = tag.includes('data-is-disabled')
				? 'DisabledColors'
				: tag.includes('data-inactive') && 'InactiveColors';
			return colors ? tag.replace('ActionListItem', `ActionListItem ${colors}`) : tag;
		});
	return settled(buttonAsPorted(named));
}

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => settled(buttonAsDrawn(html));
