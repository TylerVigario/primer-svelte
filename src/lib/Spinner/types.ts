import type { ClassValue } from 'svelte/elements';

export type SpinnerProps = {
	/** The spinner's width and height: medium unless another is named. */
	size?: 'small' | 'medium' | 'large';
	/**
	 * What screen readers say: "Loading" unless something else is given. null when the page says it
	 * in text somewhere else.
	 */
	srText?: string | null;
	/**
	 * What screen readers say.
	 *
	 * @deprecated Use `srText` instead.
	 */
	'aria-label'?: string;
	/** Classes for the spinner's svg. */
	class?: ClassValue;
	/** Styles for the spinner's svg. */
	style?: string;
	/**
	 * Whether, and how long, to wait before drawing the spinner: true or 'long' for 1000ms, 'short'
	 * for 300ms, or a number of milliseconds.
	 */
	delay?: boolean | 'short' | 'long' | number;
	[key: `data-${string}`]: unknown;
};
