import type { HTMLAttributes, HTMLDetailsAttributes } from 'svelte/elements';

export type DetailsProps = HTMLDetailsAttributes & {
	/**
	 * Whether it is open, bound with `bind:open`. Without `bind:`, whether it starts open. Given
	 * `undefined`, it stays as a click last left it.
	 *
	 * @default false
	 */
	open?: boolean | null;
	/**
	 * Whether to close it when clicking outside of it. A click in a Details inside it isn't outside.
	 *
	 * @default false
	 */
	closeOnOutsideClick?: boolean;
	/**
	 * Called with each click outside of it while it is open and `closeOnOutsideClick` is set. The
	 * event's `preventDefault()` keeps it open.
	 */
	onClickOutside?: (event: MouseEvent) => void;
	'data-component'?: string;
	/** The details drawn, bound with `bind:ref`. */
	ref?: HTMLDetailsElement | null;
};

export type DetailsSummaryProps = HTMLAttributes<HTMLElement>;
