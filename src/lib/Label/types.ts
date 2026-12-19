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

export type LabelProps = HTMLAttributes<HTMLElement> &
	Pick<HTMLButtonAttributes, 'type' | 'disabled' | 'form' | 'name' | 'value'> & {
		/**
		 * The element drawn: a span unless another is named. A button is given `type="button"`, so it
		 * doesn't submit the form it is in, unless it is given a type.
		 */
		as?: keyof HTMLElementTagNameMap;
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
	};
