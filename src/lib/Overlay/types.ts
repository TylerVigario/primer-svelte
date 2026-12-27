import type { AnchorSide } from '@primer/behaviors';
import type { AriaRole, SvelteHTMLElements } from 'svelte/elements';
import type { LinkElement } from '../Link/types.js';

export type OverlayWidth = 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge' | 'auto';

export type OverlayHeight =
	'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'auto' | 'initial' | 'fit-content';

type OverlayOwnProps = {
	/**
	 * Sets the width of the overlay, pick from our set list of widths, or pass `auto` to size it to its
	 * content. `small` corresponds to `256px`, `medium` corresponds to `320px`, `large` corresponds to
	 * `480px`, `xlarge` corresponds to `640px`, `xxlarge` corresponds to `960px`.
	 *
	 * @default 'auto'
	 */
	width?: OverlayWidth;
	/**
	 * Sets the height of the overlay, pick from our set list of heights, or pass `auto` to size it to its
	 * content, or `initial` to keep the height its content has as it opens. `xsmall` corresponds to
	 * `192px`, `small` corresponds to `256px`, `medium` corresponds to `320px`, `large` corresponds to
	 * `432px`, `xlarge` corresponds to `600px`.
	 *
	 * @default 'auto'
	 */
	height?: OverlayHeight;
	/**
	 * Sets the maximum height of the overlay, pick from our set list of heights. `xsmall` corresponds to
	 * `192px`, `small` corresponds to `256px`, `medium` corresponds to `320px`, `large` corresponds to
	 * `432px`, `xlarge` corresponds to `600px`. The overlay is never taller than the viewport.
	 */
	maxHeight?: Exclude<OverlayHeight, 'auto' | 'initial'>;
	/**
	 * Sets the maximum width of the overlay, pick from our set list of widths. `small` corresponds to
	 * `256px`, `medium` corresponds to `320px`, `large` corresponds to `480px`, `xlarge` corresponds to
	 * `640px`, `xxlarge` corresponds to `960px`. The overlay is never wider than the viewport.
	 */
	maxWidth?: Exclude<OverlayWidth, 'auto'>;
	/**
	 * Sets the visibility of the overlay.
	 *
	 * @default 'visible'
	 */
	visibility?: 'visible' | 'hidden';
	/**
	 * Sets the CSS `overflow` of the overlay.
	 *
	 * @default 'auto'
	 */
	overflow?: 'auto' | 'hidden' | 'scroll' | 'visible';
	/**
	 * The CSS `position` of the overlay, which sets how it is positioned relative to its `Portal`.
	 *
	 * @default 'absolute'
	 */
	position?: 'absolute' | 'fixed' | 'relative' | 'static' | 'sticky';
	/**
	 * Vertical top position of the overlay, relative to its closest positioned ancestor (often its
	 * `Portal`). Numbers are treated as pixels.
	 */
	top?: number | string;
	/**
	 * Horizontal left position of the overlay, relative to its closest positioned ancestor (often its
	 * `Portal`). Defaults to `0` when `right` is not set. Numbers are treated as pixels.
	 */
	left?: number | string;
	/**
	 * Horizontal right position of the overlay, relative to its closest positioned ancestor (often its
	 * `Portal`). Numbers are treated as pixels.
	 */
	right?: number | string;
	/**
	 * Vertical bottom position of the overlay, relative to its closest positioned ancestor (often its
	 * `Portal`). Numbers are treated as pixels.
	 */
	bottom?: number | string;
	/**
	 * ARIA role of the overlay, most often `dialog` or `menu`.
	 *
	 * @default 'none'
	 */
	role?: AriaRole | null;
	/** Sets the responsive variant for narrow screen sizes. */
	responsiveVariant?: 'fullscreen';
	/**
	 * If provided, the overlay slides into position from this side of the anchor with a brief animation.
	 */
	anchorSide?: AnchorSide;
	/**
	 * Elements whose clicks are ignored by `onClickOutside`. Use it to ignore the element that toggles
	 * the overlay so it isn't toggled twice.
	 */
	ignoreClickRefs?: readonly (HTMLElement | null | undefined)[];
	/**
	 * The element to focus when the overlay opens. If not provided, the first focusable element in the
	 * overlay is focused.
	 */
	initialFocusRef?: HTMLElement | null;
	/** The element to focus when the overlay closes. */
	returnFocusRef: HTMLElement | null | undefined;
	/**
	 * If `true`, focus is not moved into the overlay when it opens, even if `initialFocusRef` is
	 * provided.
	 *
	 * @default false
	 */
	preventFocusOnOpen?: boolean;
	/**
	 * If `true`, focus is not returned to `returnFocusRef` when the overlay closes. The app must manage
	 * focus itself.
	 *
	 * @default false
	 */
	preventFocusOnClose?: boolean;
	/**
	 * Called with a click outside of the overlay, as the button goes down. Typically it closes the
	 * overlay.
	 */
	onClickOutside: (event: MouseEvent) => void;
	/** Called when the Escape key is pressed. Typically it closes the overlay. */
	onEscape: (event: KeyboardEvent) => void;
	/** If defined, the overlay is rendered in the named portal. See also `Portal`. */
	portalContainerName?: string;
	/** Inline styles for the element */
	style?: string | null;
};

/** An Overlay's props, with the attributes of the element it draws. */
export type OverlayProps<As extends keyof SvelteHTMLElements = 'div'> = OverlayOwnProps &
	Omit<SvelteHTMLElements[As], keyof OverlayOwnProps> & {
		/**
		 * The element drawn, by its name.
		 *
		 * @default 'div'
		 */
		as?: As;
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};
