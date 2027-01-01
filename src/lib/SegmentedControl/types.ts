import type { Snippet } from 'svelte';
import type {
	ClassValue,
	HTMLAttributes,
	HTMLButtonAttributes,
	HTMLLiAttributes
} from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
import type { TooltipDirection } from '../Tooltip/types.js';

type SegmentedControlOwnProps = {
	/** The `SegmentedControl.Button`s or `SegmentedControl.IconButton`s, and any `SegmentedControl.Divider`s. */
	children?: Snippet;
	/** A `SegmentedControl.Action`, after the segments. */
	action?: Snippet;
	/** Accessible name for the control. Prefer `aria-labelledby` when there is a visible label. */
	'aria-label'?: string;
	/** The id of the visible label element that names the control */
	'aria-labelledby'?: string;
	/** Whether the control fills the width of its parent */
	fullWidth?: boolean | ResponsiveValue<boolean>;
	/** Called as another segment is selected, with its place among the segments, from 0. */
	onchange?: (selectedIndex: number) => void;
	/** The size of the buttons */
	size?: 'small' | 'medium';
	/**
	 * The `value` of the segment that is selected, bound with `bind:value`. Without one, it takes that of the
	 * segment that is selected as the control is drawn.
	 */
	value?: string;
	/**
	 * Configure the control's visual treatment or responsive behavior in tight spaces. With `hideLabels`, a
	 * segment shows only its leading visual. With `dropdown`, the segments are in a menu.
	 *
	 * @default 'default'
	 */
	variant?:
		'default' | 'subtle' | ResponsiveValue<'hideLabels' | 'dropdown' | 'default' | 'subtle'>;
};

/** A SegmentedControl's props, with the attributes of the ul it draws. */
export type SegmentedControlProps = SegmentedControlOwnProps &
	Omit<HTMLAttributes<HTMLUListElement>, keyof SegmentedControlOwnProps>;

type SegmentOwnProps = {
	/** What the control's `value` is while this segment is selected. */
	value?: string;
	/**
	 * Whether the segment is selected, for a control without a `value`. The app changes it in the control's
	 * `onchange`.
	 */
	selected?: boolean;
	/** Whether the segment is the one that is selected at first, for a control that keeps that itself. */
	defaultSelected?: boolean;
	/**
	 * Applies `aria-disabled` to the button. It can't be selected, and its `onclick` isn't called. The
	 * keyboard still reaches it.
	 */
	disabled?: boolean;
};

type SegmentedControlButtonOwnProps = SegmentOwnProps & {
	/**
	 * The visible label rendered in the button. It is drawn more than once, and is best kept to text, without an
	 * `id` in it.
	 */
	children?: Snippet;
	/** The leading visual comes before item label */
	leadingVisual?: Snippet;
	/** Optional counter to display on the right side of the button */
	count?: number | string;
};

/** A SegmentedControl.Button's props, with the attributes of the button it draws. */
export type SegmentedControlButtonProps = SegmentedControlButtonOwnProps &
	Omit<HTMLButtonAttributes, keyof SegmentedControlButtonOwnProps>;

type SegmentedControlIconButtonOwnProps = SegmentOwnProps & {
	/** Accessible label for the button. It is also shown in the tooltip unless `description` is set. */
	'aria-label': string;
	/** The icon that represents the segmented control item */
	icon: Snippet;
	/** Supplementary description that renders inside tooltip in place of the label. */
	description?: string;
	/**
	 * The direction for the tooltip.
	 *
	 * @default 's'
	 */
	tooltipDirection?: TooltipDirection;
	/** The class of the list item around the button. */
	class?: ClassValue;
};

/** A SegmentedControl.IconButton's props, with the attributes of the button it draws. */
export type SegmentedControlIconButtonProps = SegmentedControlIconButtonOwnProps &
	Omit<HTMLButtonAttributes, 'children' | keyof SegmentedControlIconButtonOwnProps>;

/** What the two kinds of segments are drawn from. */
export type SegmentedControlSegmentProps = SegmentOwnProps &
	Omit<HTMLButtonAttributes, 'children' | keyof SegmentOwnProps> & {
		/** What is in the button. */
		content: Snippet;
		/** What it says in the menu. */
		label: Snippet | undefined;
		/** What it shows before that in the menu. */
		visual: Snippet | undefined;
		count?: number | string;
		/** The class of the list item around the button. */
		itemClass?: ClassValue;
		'data-component': string;
		/** What its tooltip says, and whether that is a description beside its name. */
		tooltip?: { text: string; isDescription: boolean; direction: TooltipDirection | undefined };
	};

export type SegmentedControlDividerProps = Pick<HTMLLiAttributes, 'class' | 'style'>;

export type SegmentedControlActionProps = {
	/** Accessible label for the action icon button. */
	label: string;
	/** The icon rendered by the action button. */
	icon: Snippet;
	/** The handler that gets called when the action button is clicked. */
	onclick?: () => void;
	/** Whether the action is disabled. */
	disabled?: boolean;
	/** Whether the action is in a loading state. */
	loading?: boolean;
};
