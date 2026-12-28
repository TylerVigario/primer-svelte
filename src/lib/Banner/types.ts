import type { Snippet } from 'svelte';
import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { ButtonProps } from '../Button/types.js';
import type { LinkElement } from '../Link/types.js';

export type BannerVariant = 'critical' | 'info' | 'success' | 'upsell' | 'warning';

export type BannerProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
	/**
	 * The title of the Banner, which names its landmark region. It is required unless there is a
	 * `Banner.Title` among its children.
	 */
	title?: string | Snippet;
	/** More about what the title says. */
	description?: string | Snippet;
	/**
	 * Whether to hide the title visually. It still names the Banner.
	 *
	 * @default false
	 */
	hideTitle?: boolean;
	/**
	 * What the Banner says it is by its colors and its icon.
	 *
	 * @default 'info'
	 */
	variant?: BannerVariant;
	/** An icon in place of the variant's own, for the variants `info` and `upsell` only. */
	leadingVisual?: Snippet;
	/**
	 * Called with a click on the dismiss button, which is there if this is given. The app then takes
	 * the Banner off the page, and moves the focus to a useful place.
	 */
	onDismiss?: () => void;
	/** The main thing to do about what the Banner says: a `Banner.PrimaryAction`. */
	primaryAction?: Snippet;
	/** Another thing to do: a `Banner.SecondaryAction`. */
	secondaryAction?: Snippet;
	/**
	 * The space in the Banner. `compact` has less.
	 *
	 * @default 'default'
	 */
	layout?: 'default' | 'compact';
	/**
	 * Where the actions are. `inline` has them beside the title and description, except on narrow
	 * screens, and `stacked` below. By default they are beside where the Banner is wide enough.
	 *
	 * @default 'default'
	 */
	actionsLayout?: 'inline' | 'stacked' | 'default';
	/**
	 * Has it go from edge to edge of what it is in, such as a dialog, a table, or a box, without
	 * borders at its sides or round corners.
	 *
	 * @default false
	 */
	flush?: boolean;
	/** What is below the description, or a `Banner.Title` and a `Banner.Description` in place of the props. */
	children?: Snippet;
	/** The section drawn, bound with `bind:ref`. It can be given the focus. */
	ref?: HTMLElement | null;
};

export type BannerTitleProps = HTMLAttributes<HTMLHeadingElement> & {
	/**
	 * The heading drawn.
	 *
	 * @default 'h2'
	 */
	as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};

export type BannerDescriptionProps = HTMLAttributes<HTMLDivElement>;

/** A Button's props, with the attributes of the element it draws. */
export type BannerPrimaryActionProps<As extends keyof SvelteHTMLElements = 'button'> = Omit<
	ButtonProps<As>,
	'variant' | 'ref'
> & {
	/** The element drawn, bound with `bind:ref`: the one that is shown, of the two that a Banner draws. */
	ref?: LinkElement<As> | null;
};

export type BannerSecondaryActionProps<As extends keyof SvelteHTMLElements = 'button'> =
	BannerPrimaryActionProps<As>;
