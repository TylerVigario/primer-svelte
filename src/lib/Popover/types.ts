import type { HTMLAttributes } from 'svelte/elements';

export type PopoverCaret =
	| 'top'
	| 'bottom'
	| 'left'
	| 'right'
	| 'bottom-left'
	| 'bottom-right'
	| 'top-left'
	| 'top-right'
	| 'left-bottom'
	| 'left-top'
	| 'right-bottom'
	| 'right-top';

export type PopoverProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Controls the position of the caret.
	 *
	 * @default 'top'
	 */
	caret?: PopoverCaret;
	/**
	 * Set to `true` to render the popover using relative positioning.
	 *
	 * @default false
	 */
	relative?: boolean;
	/**
	 * Controls the visibility of the popover.
	 *
	 * @default false
	 */
	open?: boolean;
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type PopoverContentProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Sets the width of the popover content.
	 *
	 * @default 'small'
	 */
	width?: 'xsmall' | 'small' | 'large' | 'medium' | 'auto' | 'xlarge';
	/**
	 * Sets the height of the popover content.
	 *
	 * @default 'fit-content'
	 */
	height?: 'small' | 'large' | 'medium' | 'auto' | 'xlarge' | 'fit-content';
	/**
	 * Called with a click outside the popover content while the popover is open, as the button goes
	 * down.
	 */
	onClickOutside?: (event: MouseEvent) => void;
	/** Called when the Escape key is pressed while the popover is open. */
	onEscape?: (event: KeyboardEvent) => void;
	/**
	 * Elements on which a click isn't outside, such as the button that opens the popover, each from
	 * its `bind:this` or `bind:ref`.
	 */
	ignoreClickRefs?: readonly (HTMLElement | null | undefined)[];
};
