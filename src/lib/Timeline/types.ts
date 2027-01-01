import type { HTMLAttributes, HTMLLiAttributes, HTMLOlAttributes } from 'svelte/elements';

export type TimelineProps = Omit<HTMLOlAttributes, 'role'> & {
	/**
	 * Controls which ends of the sidebar are clipped. When set to `true` or `'both'`, hides the sidebar
	 * above the first and below the last Timeline.Item. Use `'start'` to only clip the top or `'end'` to
	 * only clip the bottom.
	 */
	clipSidebar?: boolean | 'start' | 'end' | 'both';
	/** The list drawn, bound with `bind:ref`. */
	ref?: HTMLOListElement | null;
};

export type TimelineItemProps = HTMLLiAttributes & {
	/** Reduces vertical padding and removes background from an item's badge. */
	condensed?: boolean;
	/** The list item drawn, bound with `bind:ref`. */
	ref?: HTMLLIElement | null;
};

export type TimelineBadgeVariant =
	| 'accent'
	| 'success'
	| 'attention'
	| 'severe'
	| 'danger'
	| 'done'
	| 'open'
	| 'closed'
	| 'sponsors';

/** A badge's props, with what it holds, most often an icon, as its children. */
export type TimelineBadgeProps = HTMLAttributes<HTMLDivElement> & {
	/** The color variant of the badge */
	variant?: TimelineBadgeVariant;
};

export type TimelineBodyProps = HTMLAttributes<HTMLDivElement> & {
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type TimelineBreakProps = Omit<HTMLLiAttributes, 'role'> & {
	/** The list item drawn, bound with `bind:ref`. */
	ref?: HTMLLIElement | null;
};

export type TimelineActionsProps = HTMLAttributes<HTMLDivElement> & {
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type TimelineAvatarProps = HTMLAttributes<HTMLDivElement> & {
	/** The div drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};
