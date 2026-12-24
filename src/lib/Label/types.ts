import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';

/** The colours a label comes in. */
export type LabelColorOptions =
	| 'default'
	| 'primary'
	| 'secondary'
	| 'accent'
	| 'success'
	| 'attention'
	| 'severe'
	| 'danger'
	| 'done'
	| 'sponsors';

export type LabelProps<As extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap> =
	HTMLAttributes<HTMLElement> &
		Pick<HTMLButtonAttributes, 'type' | 'disabled' | 'form' | 'name' | 'value'> & {
			/**
			 * The element drawn: a span unless another is named. A button is given `type="button"`, so it
			 * doesn't submit the form it is in, unless it is given a type.
			 */
			as?: As;
			/**
			 * The colour of the label
			 *
			 * @default 'default'
			 */
			variant?: LabelColorOptions;
			/**
			 * How large the label is drawn
			 *
			 * @default 'small'
			 */
			size?: 'small' | 'large';
			children?: Snippet;
			/** The element drawn, bound with `bind:ref`. */
			ref?: HTMLElementTagNameMap[As] | null;
		};
