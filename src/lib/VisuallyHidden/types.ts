import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type VisuallyHiddenProps = HTMLAttributes<HTMLSpanElement> & {
	children?: Snippet;
};
