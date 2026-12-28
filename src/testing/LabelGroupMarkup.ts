// Test helpers, outside the package: groups of labels, what Primer draws for them, and how to compare it
// with what the port draws.
import { asDrawn as asDrawnButtons, asPorted as asPortedButtons } from './ButtonMarkup.js';
import markup from './LabelGroupMarkup.json';
import { asDrawn as asDrawnOverlay, asPorted as asPortedOverlay } from './OverlayMarkup.js';

export type LabelGroupCase = {
	/** The texts of its labels. */
	labels: string[];
	/** What each is: 40 pixels wide, or a button or a link of that width. */
	kind?: 'box' | 'button' | 'link';
	/** How many pixels wide the element around the group is. */
	width?: number;
	/** Its own props. */
	own?: Record<string, unknown>;
	/** Whether to click the button that shows all of its labels. */
	open?: boolean;
};

/**
 * The markup Primer React 38.50.0 has drawn in Chromium for each case in `groups`, and for its overlay if
 * that is open.
 */
export const primerMarkup: Record<string, { group: string; overlay?: string }> = markup;

export const numbered = (count: number) =>
	Array.from({ length: count }, (_, n) => `Label ${n + 1}`);
const five = numbered(5);
const inline = { overflowStyle: 'inline' };

export const groups: Record<string, LabelGroupCase> = {
	plain: { labels: five },
	'plain, in lines': { labels: five, width: 120 },
	'as an ol': { labels: five, own: { as: 'ol' } },
	'as a div': { labels: five, own: { as: 'div', class: 'mine' } },
	'a class': { labels: five, own: { class: 'mine' } },
	'plain, inline': { labels: five, own: inline },
	'after three': { labels: five, own: { visibleChildCount: 3 } },
	'after three, as an ol': { labels: five, own: { visibleChildCount: 3, as: 'ol' } },
	'after three, as a div': {
		labels: five,
		own: { visibleChildCount: 3, as: 'div', class: 'mine' }
	},
	'after more than there are': { labels: five, own: { visibleChildCount: 9 } },
	'after three, inline': { labels: five, own: { visibleChildCount: 3, ...inline } },
	'where all fit': { labels: five, own: { visibleChildCount: 'auto' } },
	'where three fit': { labels: five, width: 190, own: { visibleChildCount: 'auto' } },
	'where three fit, inline': {
		labels: five,
		width: 190,
		own: { visibleChildCount: 'auto', ...inline }
	},
	'after three, open': { labels: five, own: { visibleChildCount: 3 }, open: true },
	'where three fit, open': {
		labels: five,
		width: 190,
		own: { visibleChildCount: 'auto' },
		open: true
	},
	'buttons, open': { labels: five, kind: 'button', own: { visibleChildCount: 3 }, open: true },
	'as a div, open': { labels: five, own: { visibleChildCount: 3, as: 'div' }, open: true },
	'inline, open': {
		labels: five,
		width: 190,
		own: { visibleChildCount: 3, ...inline },
		open: true
	},
	'inline as a div, open': {
		labels: five,
		own: { visibleChildCount: 3, as: 'div', ...inline },
		open: true
	}
};

/**
 * Where the overlay is, and its width, follow how large a font draws the button. Primer's tooltip has been
 * shown. A space between elements that a row or the overlay lays out isn't drawn.
 */
const placed = (html: string) =>
	html
		.replace(/ style="[^"]*--tooltip-top[^"]*"/g, '')
		.replace(/(?<=--(?:top|left): )-?[\d.]+px/g, 'placed')
		.replace(/(?<=class="OverlayContainer" [^>]*width: )[\d.]+px/g, 'placed')
		.replace(/ data-focus-trap="\w+"/g, '')
		.replace(/(?<=<\/(?:div|li|span|button)>|class="OverlayContainer"[^>]*>) (?=<)/g, '');

/** A button's has the div it starts with drawn as a span, as the port has around one that is loading. */
const unlessFirst = (convert: (html: string) => string) => (html: string) =>
	convert(`-${html}`).slice(1);

/**
 * Primer's markup as the port draws it: without the places its labels are found by, its button's item
 * where there is no button, the padding the port has in its stylesheet, and the class of its close button,
 * and with a button that says it opens a dialog.
 */
export const asPorted = (html: string) =>
	placed(
		asPortedOverlay(
			unlessFirst(asPortedButtons)(
				html
					.replace(/prc-LabelGroup-Container-[\w-]{5}(?=[ "])/g, 'LabelGroup')
					.replace(/ prc-LabelGroup-CloseButton-[\w-]{5}/g, '')
					.replace(/prc-(?:LabelGroup|AnchoredOverlay|Overlay)-([\w-]+)-[\w-]{5}(?=[ "])/g, '$1')
					.replace(/ data-index="\d+"/g, '')
					.replace(/<(li|span) data-component="LabelGroup.Toggle"><\/\1>/g, '')
					.replace(/ padding: 8px;(?=")/g, '')
					.replace(/aria-haspopup="true"/g, 'aria-haspopup="dialog"')
			)
		)
	);

/** The port's markup, to compare with Primer's. */
export const asDrawn = (html: string) => placed(asDrawnOverlay(asDrawnButtons(html)));
