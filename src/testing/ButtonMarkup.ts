// Test helpers, outside the package: what Primer draws for a Button, an IconButton and a LinkButton, and
// how to compare it with what the port draws.
import markup from './ButtonMarkup.json';
import { withAttributesInOrder } from './FormControlMarkup.js';
import { withoutComments } from './RadioGroupMarkup.js';

/** What a case puts in one of a button's parts. */
export type Visual = 'icon' | 'label' | 'keys';

/** A button: a LinkButton if `link`, an IconButton if `alone`, its own props, and what is in it. */
export type ButtonCase = {
	link?: boolean;
	alone?: Visual;
	own?: Record<string, unknown>;
	text?: string;
	leading?: Visual;
	trailing?: Visual;
	action?: Visual;
};

/**
 * The markup Primer React 38.50.0 draws in Chromium for each case in `buttons`,
 * without the paths of its icons. It logged nothing.
 */
export const primerMarkup: Record<string, string> = markup;

const variants = ['default', 'primary', 'invisible', 'danger', 'link'];
const sizes = ['small', 'medium', 'large'];

const full: ButtonCase = { text: 'Save', leading: 'icon', trailing: 'icon', action: 'icon' };

const iconButton = (own: Record<string, unknown> = {}): ButtonCase => ({
	alone: 'icon',
	own: { 'aria-label': 'Search', ...own }
});

const each = (names: string[], of: (name: string) => ButtonCase) =>
	Object.fromEntries(names.map((name) => [name, of(name)] as const));

const named = (prefix: string, cases: Record<string, ButtonCase>) =>
	Object.fromEntries(Object.entries(cases).map(([name, value]) => [`${prefix} ${name}`, value]));

export const buttons: Record<string, ButtonCase> = {
	plain: { text: 'Save' },
	empty: {},
	attributes: {
		text: 'Save',
		own: { id: 'mine', class: 'mine', title: 'Mine', type: 'submit', name: 'save', tabindex: -1 }
	},
	'data-component': { text: 'Save', own: { 'data-component': 'Mine' } },
	described: { text: 'Save', own: { 'aria-describedby': 'note' } },
	labelled: { text: 'Save', own: { 'aria-label': 'Save it' } },
	'labelled by': { text: 'Save', own: { 'aria-labelledby': 'note' } },
	summary: { text: 'More', own: { as: 'summary' } },
	...named(
		'variant',
		each(variants, (variant) => ({ ...full, own: { variant } }))
	),
	...named(
		'plain variant',
		each(variants, (variant) => ({ text: 'Save', own: { variant } }))
	),
	...named(
		'size',
		each(sizes, (size) => ({ ...full, own: { size } }))
	),
	...named(
		'disabled',
		each(variants, (variant) => ({
			text: 'Save',
			leading: 'icon',
			trailing: 'keys',
			own: { variant, disabled: true }
		}))
	),
	...named(
		'aria-disabled',
		each(variants, (variant) => ({
			text: 'Save',
			leading: 'icon',
			own: { variant, 'aria-disabled': true, count: 3 }
		}))
	),
	...named(
		'inactive',
		each(variants, (variant) => ({
			text: 'Save',
			leading: 'icon',
			trailing: 'keys',
			own: { variant, inactive: true }
		}))
	),
	...named(
		'inactive count',
		each(variants, (variant) => ({ text: 'Save', own: { variant, inactive: true, count: 3 } }))
	),
	...named(
		'expanded',
		each(variants, (variant) => ({ ...full, own: { variant, 'aria-expanded': true } }))
	),
	...named(
		'count',
		each(variants, (variant) => ({ text: 'Issues', own: { variant, count: 3 } }))
	),
	...named(
		'keys',
		each(variants, (variant) => ({ text: 'Save', trailing: 'keys', own: { variant } }))
	),
	...named(
		'keys size',
		each(sizes, (size) => ({ text: 'Save', trailing: 'keys', own: { size } }))
	),
	...named(
		'icon and count',
		each(sizes, (size) => ({
			leading: 'icon',
			own: { size, count: '3.2k', 'aria-label': 'Comments' }
		}))
	),
	'icon alone': { leading: 'icon', own: { 'aria-label': 'Comments' } },
	'count alone': { own: { count: 3 } },
	'count and visual': { text: 'Issues', trailing: 'icon', own: { count: 3 } },
	'count of none': { text: 'Issues', own: { count: 0 } },
	'label in a visual': { text: 'Issues', trailing: 'label' },
	block: { ...full, own: { block: true } },
	'block start': { ...full, own: { block: true, alignContent: 'start' } },
	...named(
		'wrap',
		each(sizes, (size) => ({
			...full,
			text: 'Save all of the changes',
			own: { size, labelWrap: true }
		}))
	),
	'wrap false': { text: 'Save', own: { labelWrap: false } },
	'dot button': { text: 'Inbox', own: { notificationIndicator: 'button' } },
	'dot visual': {
		text: 'Inbox',
		leading: 'icon',
		own: { notificationIndicator: 'leadingVisual' }
	},
	'not loading': { ...full, own: { loading: false } },
	'not loading block': { text: 'Save', own: { loading: false, block: true } },
	'not loading link': { text: 'Save', own: { loading: false, variant: 'link' } },
	'not loading link block': {
		text: 'Save',
		own: { loading: false, variant: 'link', block: true }
	},
	...named(
		'loading',
		each(variants, (variant) => ({ text: 'Save', own: { id: 'mine', variant, loading: true } }))
	),
	'loading all': { ...full, own: { id: 'mine', loading: true } },
	'loading leading': { text: 'Save', leading: 'icon', own: { id: 'mine', loading: true } },
	'loading trailing': { text: 'Save', trailing: 'icon', own: { id: 'mine', loading: true } },
	'loading trailing and action': {
		text: 'Save',
		trailing: 'icon',
		action: 'icon',
		own: { id: 'mine', loading: true }
	},
	'loading leading and action': {
		text: 'Save',
		leading: 'icon',
		action: 'icon',
		own: { id: 'mine', loading: true }
	},
	'loading action': { text: 'Save', action: 'icon', own: { id: 'mine', loading: true } },
	'loading count': { text: 'Save', own: { id: 'mine', loading: true, count: 3 } },
	'loading leading and count': {
		text: 'Save',
		leading: 'icon',
		own: { id: 'mine', loading: true, count: 3 }
	},
	'loading described': {
		text: 'Save',
		own: {
			id: 'mine',
			loading: true,
			loadingAnnouncement: 'Saving',
			'aria-describedby': 'note',
			'aria-disabled': false
		}
	},
	link: { link: true, text: 'Docs', own: { href: '#docs' } },
	'link full': { ...full, link: true, own: { href: '#docs', target: '_blank', rel: 'noopener' } },
	'link without href': { link: true, text: 'Docs' },
	'link button': { link: true, text: 'Docs', own: { as: 'button' } },
	'link disabled': { link: true, text: 'Docs', own: { href: '#docs', disabled: true } },
	...named(
		'link variant',
		each(variants, (variant) => ({ link: true, text: 'Docs', own: { href: '#docs', variant } }))
	),
	'link loading': { link: true, text: 'Docs', own: { id: 'mine', href: '#docs', loading: true } },
	...named('icon button', {
		plain: iconButton(),
		...each(variants, (variant) => iconButton({ variant, unsafeDisableTooltip: true })),
		...named(
			'disabled',
			each(variants, (variant) => iconButton({ variant, disabled: true }))
		),
		...named(
			'inactive',
			each(variants, (variant) => iconButton({ variant, inactive: true }))
		),
		...each(sizes, (size) => iconButton({ size })),
		'aria-disabled': iconButton({ 'aria-disabled': true }),
		attributes: iconButton({
			id: 'mine',
			class: 'mine',
			title: 'Mine',
			type: 'submit',
			name: 'find'
		}),
		'data-component': iconButton({ 'data-component': 'Mine' }),
		described: iconButton({ description: 'Finds a food' }),
		'described by': iconButton({ 'aria-describedby': 'note' }),
		'described by both': iconButton({ description: 'Finds a food', 'aria-describedby': 'note' }),
		'labelled by': { alone: 'icon', own: { 'aria-labelledby': 'note' } },
		direction: iconButton({ tooltipDirection: 'ne' }),
		shortcut: iconButton({ keybindingHint: 'Control+K' }),
		shortcuts: iconButton({ keybindingHint: ['Control+K', '/'], description: 'Finds a food' }),
		keyshortcuts: iconButton({ keyshortcuts: 'Control+K' }),
		'keyshortcuts without a tooltip': iconButton({
			keyshortcuts: 'Control+K',
			unsafeDisableTooltip: true
		}),
		'menu open': iconButton({ 'aria-haspopup': 'true', 'aria-expanded': true }),
		dot: iconButton({ notificationIndicator: 'icon' }),
		'dot button': iconButton({ notificationIndicator: 'button' }),
		block: iconButton({ block: true }),
		link: iconButton({ as: 'a', href: '#docs' }),
		loading: iconButton({ id: 'mine', loading: true }),
		'loading described': iconButton({ id: 'mine', loading: true, description: 'Finds a food' }),
		'loading without a tooltip': iconButton({
			id: 'mine',
			loading: true,
			unsafeDisableTooltip: true
		}),
		'not loading': iconButton({ loading: false })
	})
};

// What differs from one drawing to the next, and an icon's path, which octicons' own tests compare.
const settled = (html: string) =>
	html
		.replace(/(<svg data-component="Octicon"[^>]*>).*?<\/svg>/g, '$1</svg>')
		.replace(/ style="animation-delay: [^"]*"/g, '')
		.replace(/(<svg[^>]* aria-labelledby=)"[^"]*"/g, '$1"spinner"')
		.replace(/(<\/svg>) ?(<span[^>]* id=)"[^"]*"/g, '$1$2"spinner"')
		.replace(/&nbsp;|\u00a0/g, ' ');

/**
 * Primer's markup with its CSS modules' hashed class names as this port names them, and spans where the
 * port has them for Primer's divs, which a paragraph can't hold.
 */
export function asPorted(html: string) {
	return withAttributesInOrder(
		settled(
			html
				.replace(
					/prc-(?:Button|CounterLabel|VisuallyHidden|KeybindingHint|TooltipV2|components)-([a-zA-Z]+)-[\w-]{5}(?=[ "])/g,
					'$1'
				)
				.replace(/prc-(?:Spinner|Text|src)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
				.replace('"CounterLabel CounterLabel"', '"CounterLabel"')
				.replace(
					/^<div data-loading-wrapper/,
					'<div class="ConditionalWrapper" data-loading-wrapper'
				)
				.replace(/^<div(.*)<\/div>/s, '<span$1</span>')
				// An icon button has no text for Primer's to be named by.
				.replace(
					/(?<= class="[^"]*IconButton".* )aria-labelledby="mine-label( [^"]+)?" /,
					(_, tooltip?: string) => (tooltip ? `aria-labelledby="${tooltip.trim()}" ` : '')
				)
				.replace(/\b_r_\w+_(?=")/g, 'generated')
				.replace(/<div( id="[\w-]+-loading-announcement">[^<]*)<\/div>/, '<span$1</span>')
				.replaceAll('style="vertical-align: text-bottom;"', 'data-vertical-align="text-bottom"')
				.replaceAll('<kbd ', '<kbd dir="ltr" ')
		)
	);
}

/** The port's markup without Svelte's comments and scoping classes. */
export function asDrawn(html: string) {
	return withAttributesInOrder(
		settled(
			withoutComments(html)
				.replace(/ svelte-[a-z0-9]+(?=")/g, '')
				.replace(/(?<=[" ])[cs]\d+(?=")/g, 'generated')
				.replace(/ class="svelte-[a-z0-9]+"/g, '')
		)
	);
}
