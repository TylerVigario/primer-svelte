import DetailsImpl from './Details.svelte';
import DetailsSummary from './DetailsSummary.svelte';

/** Primer's Details, with its part as `Details.Summary`, as Primer exports it. */
export const Details: typeof DetailsImpl & {
	Summary: typeof DetailsSummary;
} = Object.assign(DetailsImpl, { Summary: DetailsSummary });
