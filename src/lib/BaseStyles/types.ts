import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type BaseStylesProps = Omit<HTMLAttributes<HTMLElement>, 'color'> & {
	/** The element drawn: a div unless another is named. */
	as?: keyof HTMLElementTagNameMap;
	/** The colour of the text inside, in place of Primer's default foreground colour. */
	color?: string;
	children?: Snippet;
};
