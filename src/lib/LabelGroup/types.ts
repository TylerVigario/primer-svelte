import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';

export interface LabelGroupProps {
	/**
	 * Customize the element type of the rendered container
	 *
	 * @default 'ul'
	 */
	as?: keyof HTMLElementTagNameMap;
	/**
	 * How hidden labels are shown. `'inline'` shows them after the visible ones. `'overlay'` shows all
	 * labels in an overlay on top of the visible ones, where each is drawn a second time.
	 *
	 * @default 'overlay'
	 */
	overflowStyle?: 'inline' | 'overlay';
	/**
	 * How many labels to show. `'auto'` shows as many as there is room for on one line. A number shows
	 * that many at most, and fewer where there is no room for them. Without it, all labels are shown,
	 * on as many lines as they need.
	 */
	visibleChildCount?: 'auto' | number;
	/** Class name(s) for custom styling */
	class?: ClassValue;
	/** The labels, each in a `LabelGroup.Item`. */
	children?: Snippet;
}

export interface LabelGroupItemProps {
	/** A Label, a Token, a link or the like. */
	children?: Snippet;
}
