import type {
	AnchorAlignment,
	AnchorPosition,
	AnchorSide,
	FocusZoneSettings
} from '@primer/behaviors';
import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { IconButtonProps } from '../Button/types.js';
import type { FocusTrapSettings } from '../internal/hooks/useFocusTrap.svelte.js';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
import type { OverlayProps } from '../Overlay/types.js';

/** What the anchor needs, to spread on it. */
export type AnchorAttributes = {
	id: string;
	'aria-haspopup': 'true';
	'aria-expanded': boolean;
	tabindex: number;
	onclick: (event: MouseEvent) => void;
	onkeydown: (event: KeyboardEvent) => void;
	[attachment: symbol]: Attachment<HTMLElement>;
};

type AnchorProps =
	| {
			/**
			 * Draws the anchor, the button that opens the overlay and that it is placed beside. It is given
			 * the attributes to spread on it.
			 */
			renderAnchor: Snippet<[anchor: AnchorAttributes]>;
			/** The anchor drawn, bound with `bind:anchorRef`. */
			anchorRef?: HTMLElement | null;
	  }
	| {
			renderAnchor?: null;
			/**
			 * The element to place the overlay beside, where the app draws one of its own. The app opens the
			 * overlay, and says so on the element with `aria-haspopup` and `aria-expanded`.
			 */
			anchorRef: HTMLElement | null | undefined;
	  };

export type AnchoredOverlayFocusZoneSettings = Omit<
	FocusZoneSettings,
	'abortSignal' | 'activeDescendantControl' | 'keyboardEventHandling'
> & {
	/**
	 * The element that keeps the focus, such as a field, while the arrow keys move from one element of
	 * the overlay to the next. It names that one with `aria-activedescendant`.
	 */
	activeDescendantFocus?: HTMLElement | null;
	/** Set to true to leave the arrow keys alone, and have each element in the overlay be a tab stop. */
	disabled?: boolean;
};

export type AnchoredOverlayProps = AnchorProps &
	Pick<OverlayProps, 'height' | 'width'> & {
		/**
		 * Whether the overlay is open. With `bind:open` it follows the clicks and keys that open and close
		 * it.
		 *
		 * @default false
		 */
		open?: boolean;
		/**
		 * Called as a click or a key on the anchor opens the overlay, with which of them it was, and the
		 * event of a key.
		 */
		onOpen?: (gesture: 'anchor-click' | 'anchor-key-press', event?: KeyboardEvent) => unknown;
		/** Called as someone closes the overlay, with how they did. */
		onClose?: (gesture: 'anchor-click' | 'click-outside' | 'escape' | 'close') => unknown;
		/** An id for the anchor, in place of a generated one. */
		anchorId?: string;
		/**
		 * The side of the anchor the overlay is on. It is on another one where there is no room for it.
		 *
		 * @default 'outside-bottom'
		 */
		side?: AnchorSide;
		/**
		 * How the overlay lines up with the anchor. Above and below it, `start` is where its text starts,
		 * which is on the right in right-to-left text. Beside it, `start` is the top.
		 *
		 * @default 'start'
		 */
		align?: AnchorAlignment;
		/**
		 * The pixels between the overlay and the side of the anchor it is on. A negative number has it
		 * cover the anchor.
		 *
		 * @default 4, or 0 for a `side` of `inside-center`
		 */
		anchorOffset?: number;
		/**
		 * The pixels to move the overlay from where it lines up with the anchor, toward the center. With an
		 * `align` of `center`, it moves right, or down.
		 *
		 * @default 0, or 4 inside of the anchor
		 */
		alignmentOffset?: number;
		/**
		 * Whether the overlay stays in the part of the page that is seen. Otherwise it can go on to where
		 * the page is scrolled to.
		 *
		 * @default false, or true for an ActionMenu in a Dialog
		 */
		displayInViewport?: boolean;
		/**
		 * If true, an overlay above its anchor keeps its height as its content shrinks, so that it doesn't
		 * move.
		 *
		 * @default false
		 */
		pinPosition?: boolean;
		/** Called with where the overlay is as it opens, and each time that changes. */
		onPositionChange?: (change: { position: AnchorPosition }) => void;
		/**
		 * What the overlay is on narrow screens. `{ narrow: 'fullscreen' }` has it cover the screen there.
		 *
		 * @default { regular: 'anchored', narrow: 'anchored' }
		 */
		variant?: ResponsiveValue<'anchored', 'anchored' | 'fullscreen'>;
		/**
		 * Whether an overlay that covers narrow screens has a close button there.
		 *
		 * @default true
		 */
		displayCloseButton?: boolean;
		/** Props for the close button. Its name is "Close" unless it is given another. */
		closeButtonProps?: Partial<IconButtonProps>;
		/** Props for the Overlay. */
		overlayProps?: Partial<Omit<OverlayProps, 'as' | 'children' | 'height' | 'ref' | 'width'>>;
		/** Settings of the focus trap, which keeps the focus in the overlay while it is open. */
		focusTrapSettings?: FocusTrapSettings;
		/** Settings of the focus zone, in which the up and down arrows go from one element to the next. */
		focusZoneSettings?: AnchoredOverlayFocusZoneSettings;
		/** The class of the overlay. */
		class?: OverlayProps['class'];
		/** The content of the overlay. */
		children?: Snippet;
		/** The overlay drawn while it is open, bound with `bind:ref`. */
		ref?: HTMLDivElement | null;
	};
