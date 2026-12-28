// Test helpers, outside the package: banners, what Primer draws for them, and how to compare it with what
// the port draws.
import markup from './BannerMarkup.json';
import { asDrawn as asDrawnButtons, asPorted as asPortedButtons } from './ButtonMarkup.js';

export type BannerCase = {
	/** The Banner's own props that aren't snippets. */
	own?: Record<string, unknown>;
	/** The text of its actions, and their props. */
	primary?: string;
	secondary?: string;
	primaryProps?: Record<string, unknown>;
	secondaryProps?: Record<string, unknown>;
	/** Whether it can be dismissed. */
	dismiss?: boolean;
	/** Whether it is given an icon. */
	visual?: boolean;
	/** The props of a Banner.Title and a Banner.Description among its children. */
	titlePart?: Record<string, unknown>;
	descriptionPart?: Record<string, unknown>;
	/** Whether the title and the description are given as snippets with an element in them. */
	marked?: boolean;
	/** How many pixels wide the element around the banner is. */
	width?: number;
};

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `banners`. */
export const primerMarkup: Record<string, string> = markup;

const title = 'Update your billing address';
const description =
	'Your billing address is out of date, and your next invoice will be sent to the old one until you change it.';
const words = { title, description };
const both = { primary: 'Update address', secondary: 'Remind me' };

export const banners: Record<string, BannerCase> = {
	'a title': { own: { title } },
	'a title and a description': { own: words },
	critical: { own: { ...words, variant: 'critical' } },
	success: { own: { ...words, variant: 'success' } },
	upsell: { own: { ...words, variant: 'upsell' } },
	warning: { own: { ...words, variant: 'warning' } },
	'an icon of its own': { own: words, visual: true },
	'an icon of its own, upsell': { own: { ...words, variant: 'upsell' }, visual: true },
	'an icon of its own, critical': { own: { ...words, variant: 'critical' }, visual: true },
	'a title that is hidden': { own: { ...words, hideTitle: true } },
	dismissible: { own: words, dismiss: true },
	'dismissible, its title hidden': { own: { ...words, hideTitle: true }, dismiss: true },
	'two actions': { own: words, ...both },
	'two actions, narrow': { own: words, ...both, width: 320 },
	'two actions, dismissible': { own: words, ...both, dismiss: true },
	'two actions, dismissible, narrow': { own: words, ...both, dismiss: true, width: 320 },
	'two actions, its title hidden': { own: { ...words, hideTitle: true }, ...both },
	'two actions, its title hidden, dismissible': {
		own: { ...words, hideTitle: true },
		...both,
		dismiss: true
	},
	'one action': { own: words, primary: 'Update address' },
	'the other action': { own: words, secondary: 'Remind me' },
	'an action as a link': {
		own: words,
		primary: 'Update address',
		primaryProps: { as: 'a', href: '#billing', class: 'mine' }
	},
	'one that looks like a link': {
		own: words,
		primary: 'Update address',
		primaryProps: { variant: 'link' }
	},
	'an action that is disabled': { own: words, ...both, secondaryProps: { disabled: true } },
	inline: { own: { ...words, actionsLayout: 'inline' }, ...both },
	'inline, dismissible': { own: { ...words, actionsLayout: 'inline' }, ...both, dismiss: true },
	stacked: { own: { ...words, actionsLayout: 'stacked' }, ...both },
	'stacked, dismissible': { own: { ...words, actionsLayout: 'stacked' }, ...both, dismiss: true },
	compact: { own: { ...words, layout: 'compact' }, ...both },
	flush: { own: { ...words, flush: true }, ...both },
	'attributes of its own': { own: { ...words, id: 'billing', class: 'mine', 'data-kind': 'a' } },
	'an aria-label': { own: { ...words, 'aria-label': 'Billing' } },
	'an aria-labelledby': { own: { ...words, 'aria-label': 'Billing', 'aria-labelledby': 'other' } },
	'a title and a description as parts': {
		titlePart: { as: 'h3', class: 'mine', 'data-kind': 'a' },
		descriptionPart: { class: 'mine', 'data-kind': 'b' }
	},
	'words with an element in them': { own: {}, marked: true }
};

/** The texts of a case's parts. */
export const texts = { title, description };

/**
 * Primer's markup as the port draws it: without the `layout` that Primer's writes on the section. A button
 * at the start has the div it is in drawn as a span, as the port has around one that is loading.
 */
export const asPorted = (html: string) =>
	asPortedButtons(
		html.replace(/prc-Banner-(\w+)-[\w-]{5}(?=[ "])/g, '$1').replace(/ layout="\w+"/g, '')
	);

/**
 * The port's markup, to compare with Primer's. A space between elements isn't drawn, as each is in a grid
 * or is a block.
 */
export const asDrawn = (html: string) => asDrawnButtons(html).replace(/(?<=>)\s+(?=<)/g, '');
