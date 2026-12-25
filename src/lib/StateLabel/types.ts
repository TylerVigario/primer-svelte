import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type StateLabelProps = HTMLAttributes<HTMLSpanElement> & {
	/**
	 * The size of the label.
	 *
	 * @default 'medium'
	 */
	size?: 'small' | 'medium';
	/**
	 * Use `size` instead.
	 *
	 * @default 'normal'
	 * @deprecated use size property with value 'small' or 'medium' instead
	 */
	variant?: 'normal' | 'small';
	/** The status to display, which sets the label's icon, color and accessible label. */
	status:
		| 'issueOpened'
		| 'pullOpened'
		| 'issueClosed'
		| 'issueClosedNotPlanned'
		| 'pullClosed'
		| 'pullMerged'
		| 'draft'
		| 'issueDraft'
		| 'pullQueued'
		| 'unavailable'
		| 'alertOpened'
		| 'alertFixed'
		| 'alertDismissed'
		| 'alertClosed'
		| 'open'
		| 'closed'
		| 'archived';
	/** The word for the status, such as "Open". The icon says what it is the status of. */
	children?: Snippet;
	/** The span, bound with `bind:ref`. */
	ref?: HTMLSpanElement | null;
};
