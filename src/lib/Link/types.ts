import type { SvelteHTMLElements } from 'svelte/elements';

type LinkOwnProps = {
	/**
	 * Has no effect. Use CSS modules to style the hover color instead.
	 *
	 * @deprecated use CSS modules to style hover color
	 */
	hoverColor?: string;
	/**
	 * Uses a less prominent shade for Link color, and the default link shade on hover.
	 *
	 * @default false
	 */
	muted?: boolean;
	/**
	 * Set to true for links adjacent to text, underlining them for clear visibility and improved
	 * accessibility.
	 *
	 * @default false
	 */
	inline?: boolean;
};

/** The element a Link draws, by the name its `as` gives. */
export type LinkElement<As> = As extends keyof HTMLElementTagNameMap
	? HTMLElementTagNameMap[As]
	: Element;

/**
 * A Link's props, with the attributes of the element it draws: an a unless `as` names another,
 * which should be a button.
 */
export type LinkProps<As extends keyof SvelteHTMLElements = 'a'> = LinkOwnProps &
	SvelteHTMLElements[As] & {
		/**
		 * The element drawn: an a unless another is named. It should be an a or a button.
		 *
		 * @default 'a'
		 */
		as?: As;
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};
