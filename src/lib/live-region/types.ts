import type { Snippet } from 'svelte';
import type { SvelteHTMLElements } from 'svelte/elements';

type AnnounceOwnProps = {
	/**
	 * Whether what it holds is said when it is first shown, as well as when it changes.
	 *
	 * @default true
	 */
	announceOnShow?: boolean;
	/**
	 * Whether it is hidden, and so isn't said. This doesn't hide it, which the app does.
	 *
	 * @default false
	 */
	hidden?: boolean;
	/** How long it waits to be said, in milliseconds. Only for `polite`. */
	delayMs?: number;
	/**
	 * Whether it is said after what is being said, or at once.
	 *
	 * @default 'polite'
	 */
	politeness?: 'assertive' | 'polite';
};

// The attributes of the element drawn, but for those that are props here.
type AttributesOf<As extends keyof SvelteHTMLElements> = Omit<
	SvelteHTMLElements[As],
	keyof AnnounceOwnProps | 'as' | 'children'
> & {
	/**
	 * The element drawn, by its name.
	 *
	 * @default 'div'
	 */
	as?: As;
	children?: Snippet;
};

/** An Announce's props, with the attributes of the element it draws. */
export type AnnounceProps<As extends keyof SvelteHTMLElements = 'div'> = AnnounceOwnProps &
	AttributesOf<As>;

/** An AriaAlert's props, with the attributes of the element it draws. */
export type AriaAlertProps<As extends keyof SvelteHTMLElements = 'div'> = Pick<
	AnnounceOwnProps,
	'announceOnShow' | 'hidden'
> &
	AttributesOf<As>;

/** An AriaStatus's props, with the attributes of the element it draws. */
export type AriaStatusProps<As extends keyof SvelteHTMLElements = 'div'> = Pick<
	AnnounceOwnProps,
	'delayMs' | 'hidden'
> & {
	/**
	 * Whether what it holds is said when it is first shown, as well as when it changes.
	 *
	 * @default false
	 */
	announceOnShow?: boolean;
} & AttributesOf<As>;
