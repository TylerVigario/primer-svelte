// Test helpers, outside the package: what Primer draws for a ButtonGroup, and how to compare it with what
// the port draws.
import markup from './ButtonGroupMarkup.json';
import { asDrawn, asPorted, type ButtonCase } from './ButtonMarkup.js';

/** A button in a group, in a Tooltip if it has a `tip`. */
export type GroupItem = ButtonCase & { tip?: string };

/** A group: its own props, and its buttons. */
export type GroupCase = { own?: Record<string, unknown>; items: GroupItem[] };

/** The markup Primer React 38.50.0 draws in Chromium for each case in `groups`. It logged nothing. */
export const primerMarkup: Record<string, string> = markup;

const [one, two, three] = ['One', 'Two', 'Three'].map((text): GroupItem => ({ text }));
const icon = (name: string, own: Record<string, unknown> = {}): GroupItem => ({
	alone: 'icon',
	own: { 'aria-label': name, ...own }
});
const having = (own: Record<string, unknown>, ...items: GroupItem[]) =>
	items.map((item) => ({ ...item, own: { ...item.own, ...own } }));

export const groups: Record<string, GroupCase> = {
	empty: { items: [] },
	one: { items: [one] },
	two: { items: [one, two] },
	three: { items: [one, two, three] },
	attributes: {
		own: { id: 'mine', class: 'mine', title: 'Mine', 'aria-label': 'Views', role: 'group' },
		items: [one, two]
	},
	toolbar: {
		own: { role: 'toolbar', 'aria-label': 'Views' },
		items: [one, icon('Search'), ...having({ disabled: true }, two), three]
	},
	'data-component': { own: { 'data-component': 'Mine' }, items: [one, two] },
	'as a section': { own: { as: 'section' }, items: [one, two] },
	icons: { items: [icon('A'), icon('B'), icon('C')] },
	'icons without tooltips': {
		items: having({ unsafeDisableTooltip: true }, icon('A'), icon('B'), icon('C'))
	},
	'a button and an icon': { items: [one, icon('More')] },
	tooltips: { items: [{ ...one, tip: 'First' }, two, { ...three, tip: 'Last' }] },
	links: { items: having({ href: '#x' }, { ...one, link: true }, { ...two, link: true }) },
	'a button and a link': { items: [one, { ...two, link: true, own: { href: '#x' } }] },
	'a link and a button': { items: [{ ...one, link: true, own: { href: '#x' } }, two] },
	loading: { items: [...having({ id: 'mine', loading: true }, one), two, three] },
	'loading last': { items: [one, two, ...having({ id: 'mine', loading: true }, three)] },
	'not loading': { items: having({ loading: false }, one, two, three) },
	'an icon that can load': { items: [one, icon('More', { loading: false })] },
	small: { items: having({ size: 'small' }, one, two, icon('C')) },
	large: { items: having({ size: 'large' }, one, two, icon('C')) },
	sizes: { items: [...having({ size: 'small' }, one), two, ...having({ size: 'large' }, three)] },
	primary: { items: having({ variant: 'primary' }, one, icon('More')) },
	invisible: { items: having({ variant: 'invisible' }, one, two) },
	'link variant': { items: having({ variant: 'link' }, one, two) },
	disabled: { items: [one, ...having({ disabled: true }, two), three] },
	counts: { items: having({ count: 3 }, one, two) },
	wraps: {
		items: having(
			{ labelWrap: true },
			{ text: 'Save all of the changes' },
			{ text: 'Discard them' }
		)
	},
	'wraps in part': {
		items: having({ labelWrap: true }, { text: 'Save all of the changes' }, { text: 'X' })
	},
	block: { items: having({ block: true }, one, three) }
};

/** Primer's markup as the port draws it: without the div, an Item, that Primer has around each button. */
export function asPortedGroup(html: string) {
	const drawn = document.createElement('div');
	drawn.innerHTML = html;
	const group = drawn.firstElementChild!;
	group.className = group.className.replace(/prc-ButtonGroup-ButtonGroup-[\w-]{5}/, 'ButtonGroup');
	const items = [...group.children].map((item) =>
		[...item.children].map(({ outerHTML }) => asPorted(outerHTML)).join('')
	);
	const own = group.cloneNode() as Element;
	return asDrawn(own.outerHTML).replace('></', `>${items.join('')}</`);
}
