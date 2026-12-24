import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type CounterLabelProps = HTMLAttributes<HTMLSpanElement> & {
	/**
	 * Use `variant` instead.
	 *
	 * @deprecated use variant instead
	 */
	scheme?: 'primary' | 'secondary';
	/**
	 * Pass in 'primary' for a darker background and inverse text, or 'secondary' for a lighter
	 * background and primary text. Omitting the variant prop renders the default counter scheme
	 *
	 * @default 'secondary'
	 */
	variant?: 'primary' | 'secondary';
	'data-component'?: string;
	/** The count, drawn once to be seen and once to be read by screen readers. */
	children?: Snippet;
	/** The span that is seen, bound with `bind:ref`. */
	ref?: HTMLSpanElement | null;
};
