import type { SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

/** A BranchName's props, with the attributes of the element it draws: an a unless `as` names another. */
export type BranchNameProps<As extends keyof SvelteHTMLElements = 'a'> = SvelteHTMLElements[As] & {
	/**
	 * The element drawn: an a unless another is named. A name that links to nothing is best a span.
	 *
	 * @default 'a'
	 */
	as?: As;
	/** The element drawn, bound with `bind:ref`. */
	ref?: LinkElement<As> | null;
};
