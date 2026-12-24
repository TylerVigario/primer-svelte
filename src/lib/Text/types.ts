import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type TextProps<As extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap> =
	HTMLAttributes<HTMLElement> & {
		/** The element drawn: a span unless another is named. */
		as?: As;
		/** Sets the font size of the text. */
		size?: 'large' | 'medium' | 'small';
		/** Sets the font weight of the text. */
		weight?: 'light' | 'normal' | 'medium' | 'semibold';
		/** Sets the CSS `white-space` property of the text. */
		whiteSpace?: 'pre' | 'normal' | 'nowrap' | 'pre-wrap' | 'pre-line';
		children?: Snippet;
		/** The element drawn, bound with `bind:ref`. */
		ref?: HTMLElementTagNameMap[As] | null;
	};
