import type { AnchorPosition } from '@primer/behaviors';
import type { Snippet } from 'svelte';
import type { SvelteHTMLElements } from 'svelte/elements';
import type { AnchorAttributes, AnchoredOverlayProps } from '../AnchoredOverlay/types.js';
import type { ButtonProps } from '../Button/types.js';
import type { OverlayProps } from '../Overlay/types.js';

export type ActionMenuProps = {
	/** An `ActionMenu.Button` or `ActionMenu.Anchor`, and an `ActionMenu.Overlay`. */
	children?: Snippet;
	/**
	 * Whether the menu is open. With `bind:open` it follows the clicks and keys that open and close it.
	 *
	 * @default false
	 */
	open?: boolean;
	/** Called as someone opens or closes the menu, with whether it is open. */
	onOpenChange?: (open: boolean) => void;
	/**
	 * The element the menu is placed beside, bound with `bind:anchorRef`. Without an `ActionMenu.Button` or
	 * `ActionMenu.Anchor`, it is one of the app's, which opens the menu itself.
	 */
	anchorRef?: HTMLElement | null;
};

/** What an ActionMenu.Anchor hands its `children`, to spread on the button that opens the menu. */
export type ActionMenuAnchorAttributes = AnchorAttributes;

export type ActionMenuAnchorProps = {
	/** Draws the button that opens the menu. It is given the attributes to spread on it. */
	children: Snippet<[anchor: ActionMenuAnchorAttributes]>;
	/** An id for the button, in place of a generated one. The menu is named by it. */
	id?: string;
};

/** An ActionMenu.Button's props, which are those of a Button. */
export type ActionMenuButtonProps<As extends keyof SvelteHTMLElements = 'button'> = ButtonProps<As>;

export type ActionMenuOverlayProps = Partial<Omit<OverlayProps, 'as' | 'children' | 'ref'>> &
	Pick<AnchoredOverlayProps, 'align' | 'displayInViewport' | 'variant'> & {
		/**
		 * The side of the anchor the menu is on. That of a submenu is by default the one its text goes to:
		 * `outside-right`, or `outside-left` in right-to-left text.
		 *
		 * @default 'outside-bottom'
		 */
		side?: AnchoredOverlayProps['side'];
		/** The items of the menu, in an `ActionList`. */
		children?: Snippet;
		/** Called with where the menu is as it opens, and each time that changes. */
		onPositionChange?: (change: { position: AnchorPosition }) => void;
		/** The overlay drawn while the menu is open, bound with `bind:ref`. */
		ref?: HTMLDivElement | null;
	};
