import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

type ProgressProp = {
	/**
	 * Used to set the size of the green bar
	 *
	 * @default 0
	 */
	progress?: string | number;
	/**
	 * Set the progress bar color
	 *
	 * @default 'success.emphasis'
	 */
	bg?: string;
	'data-component'?: string;
};

export type ProgressBarItemProps = HTMLAttributes<HTMLSpanElement> &
	ProgressProp & {
		/** The span drawn, bound with `bind:ref`. */
		ref?: HTMLSpanElement | null;
	};

export type ProgressBarProps = HTMLAttributes<HTMLSpanElement> &
	ProgressProp & {
		/**
		 * Styles the progress bar inline
		 *
		 * @default false
		 */
		inline?: boolean;
		/**
		 * Controls the height of the progress bar. If omitted, height is set to the default height.
		 *
		 * @default 'default'
		 */
		barSize?: 'small' | 'default' | 'large';
		/** Whether the filled in area(s) of the progress bar will be animated or not */
		animated?: boolean;
		/** The bar's items, each a `ProgressBar.Item`, instead of a `progress` of its own. */
		children?: Snippet;
		/** The span drawn around the items, bound with `bind:ref`. */
		ref?: HTMLSpanElement | null;
	};
