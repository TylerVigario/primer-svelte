// Test helpers, outside the package: what Primer draws for a SegmentedControl, and how to compare it with what
// the port draws.
import { asDrawn as asDrawnMenu, asPorted as asPortedMenu } from './ActionMenuMarkup.js';
import markup from './SegmentedControlMarkup.json';

/** A segment, with its own props: a button with a label, or one with an icon alone. */
export type SegmentCase = {
	text: string;
	/** Whether it is an IconButton. */
	isIcon?: boolean;
	/** Whether it has an icon before its label. */
	visual?: boolean;
	own?: Record<string, unknown>;
};

export type PartCase = SegmentCase | { divider: Record<string, unknown> };

/** A SegmentedControl: its own props, its parts, and its action's props if it has one. */
export type ControlCase = {
	own?: Record<string, unknown>;
	parts: PartCase[];
	action?: Record<string, unknown> & { label: string };
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `controls`, without the paths of its
 * icons: the control, and what its button opens for one that has a menu.
 */
export const primerMarkup: Record<string, { control: string; menu?: string }> = markup;

const texts = ['Preview', 'Raw', 'Blame'];
const segments = (
	own: (index: number) => Omit<SegmentCase, 'text'> = () => ({}),
	among = texts
): SegmentCase[] => among.map((text, index) => ({ text, ...own(index) }));

const plain = segments();
const second = segments((index) => ({ own: { selected: index === 1 } }));
const visuals = segments(() => ({ visual: true }));
const icons = segments(() => ({ isIcon: true }));
const counted = segments((index) => ({ visual: index > 0, own: { count: 5 * index } }));
const [first, ...others] = plain;
const divided: PartCase[] = [first, { divider: {} }, ...others];
const action = { label: 'Add' };
const named = { 'aria-label': 'File view' };
const responsive = (name: string, values: Record<string, unknown>) => ({
	...named,
	[name]: values
});

export const controls: Record<string, ControlCase> = {
	plain: { own: named, parts: plain },
	'the second': { own: named, parts: second },
	'one that starts selected': {
		own: named,
		parts: segments((index) => ({ own: { defaultSelected: index === 2 } }))
	},
	one: { own: named, parts: [first] },
	visuals: { own: named, parts: visuals },
	counts: { own: named, parts: counted },
	'icons alone': { own: named, parts: icons },
	'icons that are described': {
		own: named,
		parts: segments(() => ({ isIcon: true, own: { description: 'What it is' } }))
	},
	disabled: {
		own: named,
		parts: segments((index) => ({ visual: true, own: { disabled: index !== 1 } }))
	},
	'disabled icons': {
		own: named,
		parts: segments((index) => ({ isIcon: true, own: { disabled: index !== 1 } }))
	},
	attributes: {
		own: {
			'aria-labelledby': 'its',
			'aria-describedby': 'its',
			id: 'mine',
			class: 'mine',
			title: 'Mine',
			style: 'margin-top: 4px;'
		},
		parts: [
			{
				text: 'Preview',
				own: { id: 'its', class: 'its', title: 'Its', 'data-x': 'x', value: 'p' }
			},
			{
				text: 'Raw',
				isIcon: true,
				own: { id: 'it', class: 'its', 'data-x': 'x', tooltipDirection: 'n' }
			}
		]
	},
	small: { own: { ...named, size: 'small' }, parts: visuals },
	medium: { own: { ...named, size: 'medium' }, parts: plain },
	'full width': { own: { ...named, fullWidth: true }, parts: visuals },
	'full width, icons': { own: { ...named, fullWidth: true }, parts: icons },
	'not full width': { own: { ...named, fullWidth: false }, parts: plain },
	'full width when narrow': {
		own: responsive('fullWidth', { narrow: true, regular: false }),
		parts: icons
	},
	'full width when regular': {
		own: responsive('fullWidth', { regular: true, wide: false }),
		parts: plain
	},
	'full width when wide': { own: responsive('fullWidth', { wide: true }), parts: plain },
	'a divider': { own: named, parts: divided },
	'a divider before the selected one': {
		own: named,
		parts: [first, { divider: {} }, { text: 'Raw', own: { selected: true } }]
	},
	subtle: { own: { ...named, variant: 'subtle' }, parts: counted },
	'subtle, small': { own: { ...named, variant: 'subtle', size: 'small' }, parts: second },
	'subtle, icons': { own: { ...named, variant: 'subtle' }, parts: icons },
	'subtle, a divider': { own: { ...named, variant: 'subtle' }, parts: divided },
	'subtle, a divider with a style': {
		own: { ...named, variant: 'subtle' },
		parts: [first, { divider: { class: 'mine', style: 'margin: 0px;' } }, ...others]
	},
	'subtle, disabled': {
		own: { ...named, variant: 'subtle' },
		parts: segments((index) => ({ visual: true, own: { disabled: index !== 1 } }))
	},
	'subtle when narrow': { own: responsive('variant', { narrow: 'subtle' }), parts: visuals },
	'subtle when regular': {
		own: responsive('variant', { regular: 'subtle', wide: 'default' }),
		parts: divided
	},
	'subtle when wide': { own: responsive('variant', { wide: 'subtle' }), parts: divided },
	'an action': { own: named, parts: plain, action },
	'a small action': { own: { ...named, size: 'small' }, parts: plain, action },
	'a disabled action': { own: named, parts: plain, action: { ...action, disabled: true } },
	'an action that loads': { own: named, parts: plain, action: { ...action, loading: true } },
	'an action, full width': { own: { ...named, fullWidth: true }, parts: plain, action },
	'an action, full width when narrow': {
		own: responsive('fullWidth', { narrow: true }),
		parts: plain,
		action
	},
	'an action, full width when regular': {
		own: responsive('fullWidth', { regular: true, wide: false }),
		parts: plain,
		action
	},
	'an action, full width when wide': {
		own: responsive('fullWidth', { wide: true }),
		parts: plain,
		action
	},
	'a menu': { own: responsive('variant', { narrow: 'dropdown' }), parts: second },
	'a menu when regular': {
		own: responsive('variant', { regular: 'dropdown', wide: 'dropdown' }),
		parts: visuals
	},
	'a menu when wide': { own: responsive('variant', { wide: 'dropdown' }), parts: plain },
	'a menu of icons': { own: responsive('variant', { narrow: 'dropdown' }), parts: icons },
	'a menu with a divider': {
		own: responsive('variant', { narrow: 'dropdown' }),
		parts: [first, { divider: { class: 'mine', style: 'margin: 0px;' } }, ...others]
	},
	'a menu with an action': {
		own: responsive('variant', { narrow: 'dropdown' }),
		parts: visuals,
		action
	},
	'a menu with a disabled action': {
		own: responsive('variant', { narrow: 'dropdown', regular: 'subtle', wide: 'default' }),
		parts: visuals,
		action: { ...action, disabled: true }
	},
	'a menu, full width': {
		own: { ...responsive('variant', { narrow: 'dropdown' }), fullWidth: true },
		parts: visuals
	},
	'no labels': { own: responsive('variant', { narrow: 'hideLabels' }), parts: visuals },
	'no labels when regular': {
		own: responsive('variant', { regular: 'hideLabels', wide: 'hideLabels' }),
		parts: visuals
	},
	'no labels when wide': {
		own: responsive('variant', { wide: 'hideLabels' }),
		parts: visuals
	}
};

/** The controls drawn on the server. */
export const served: Record<string, ControlCase> = {
	plain: controls.plain,
	last: {
		own: { ...named, value: 'c' },
		parts: segments((index) => ({ own: { value: 'abc'[index] } }))
	},
	started: controls['one that starts selected'],
	menu: { ...controls['a menu with an action'], parts: second },
	icons: controls['icons that are described']
};

/**
 * Primer's markup as the port draws it: with the hidden labels as text, without a property that nothing reads,
 * and with the menu after the segments. What the menu's button is named is left out of both.
 */
export function asPorted(html: string) {
	const box = document.createElement('div');
	box.innerHTML = html
		.replace(/prc-SegmentedControl-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/ style="--separator-color:[^;"]*;"/g, '')
		// An icon button has no text for Primer's to be named by.
		.replace(/aria-labelledby="_r_\w+_-label /g, 'aria-labelledby="');
	box.querySelector('.DropdownGroup > ul')?.after(...box.querySelectorAll('.DropdownContainer'));
	for (const text of box.querySelectorAll('.Text')) {
		const copy = document.createElement('span');
		copy.className = 'BoldCopy';
		copy.ariaHidden = 'true';
		copy.textContent = text.getAttribute('data-text');
		text.removeAttribute('data-text');
		text.append(copy);
	}
	return asPortedMenu(withoutName(box).innerHTML);
}

/** The port's markup, to compare with Primer's. */
export function asDrawn(html: string) {
	const box = document.createElement('div');
	box.innerHTML = html;
	for (const text of box.querySelectorAll('.DropdownContainer [data-component="text"]'))
		text.innerHTML = text.querySelector('[id$="-selected"]')?.innerHTML ?? '';
	return asDrawnMenu(withoutName(box).innerHTML);
}

function withoutName(box: HTMLElement) {
	// Not a name that a heading gives, as a list's would be.
	const list = box.querySelector('.SegmentedControl');
	const name = list?.getAttribute('aria-label');
	list?.removeAttribute('aria-label');
	if (name) list?.setAttribute('data-name', name);
	const button = box.querySelector('.DropdownContainer button');
	for (const name of ['aria-label', 'aria-labelledby', 'data-size']) button?.removeAttribute(name);
	return box;
}
