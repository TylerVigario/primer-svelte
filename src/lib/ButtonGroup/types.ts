import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

type ButtonGroupOwnProps = {
	/** The buttons. */
	children?: Snippet;
	/**
	 * The role of the group. Set to `toolbar` to enable arrow key navigation between buttons. A toolbar
	 * needs a name, from an `aria-label` or an `aria-labelledby`.
	 */
	role?: HTMLAttributes<HTMLElement>['role'];
};

/** A ButtonGroup's props, with the attributes of the element it draws. */
export type ButtonGroupProps<As extends keyof SvelteHTMLElements = 'div'> = ButtonGroupOwnProps &
	Omit<SvelteHTMLElements[As], keyof ButtonGroupOwnProps> & {
		/**
		 * The element drawn, by its name.
		 *
		 * @default 'div'
		 */
		as?: As;
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};
