// Test helpers, outside the package: what Primer draws for a Details, and how to compare it with
// what the port draws.
import type { DetailsProps, DetailsSummaryProps } from '../lib/Details/types.js';

export { asDrawn, withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `detailses`.
export const primerMarkup = {
	empty: '<details class="prc-Details-Details-GckmQ" data-component="Details"></details>',
	summary:
		'<details class="prc-Details-Details-GckmQ" data-component="Details"><summary data-component="Details.Summary">See</summary>Content</details>',
	native:
		'<details class="prc-Details-Details-GckmQ" data-component="Details"><summary>See</summary>Content</details>',
	open: '<details class="prc-Details-Details-GckmQ" open="" data-component="Details"><summary data-component="Details.Summary">See</summary>Content</details>',
	custom:
		'<details class="mine prc-Details-Details-GckmQ" id="me" data-component="Mine"><summary class="yours" id="you" data-component="Details.Summary">See</summary>Content</details>'
};

// A case: the Details's props, and `summary`, its Details.Summary's props, 'native' for a summary
// of the page's own, or undefined for a Details with nothing in it.
export type DetailsCase = Omit<DetailsProps, 'children' | 'ref'> & {
	summary?: DetailsSummaryProps | 'native';
};

export const detailses: Record<keyof typeof primerMarkup, DetailsCase> = {
	empty: {},
	summary: { summary: {} },
	native: { summary: 'native' },
	open: { open: true, summary: {} },
	custom: {
		class: 'mine',
		id: 'me',
		'data-component': 'Mine',
		summary: { class: 'yours', id: 'you', 'data-component': 'Yours' }
	}
};

// Primer's markup as this port draws it: its CSS modules' hashed class name without the hash.
export function asPorted(markup: string) {
	return markup.replace(/prc-Details-Details-[\w-]{5}(?=[ "])/g, 'Details');
}
