import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

/** Primer's steps of space: none, 16px, or 16px that is 24px from 1012px. */
export type PageLayoutSpacing = 'none' | 'condensed' | 'normal';

export type PageLayoutProps = {
	/**
	 * The maximum width of the page container.
	 * @default 'xlarge'
	 */
	containerWidth?: 'full' | 'medium' | 'large' | 'xlarge';
	/**
	 * The spacing between the outer edges of the page container and the viewport.
	 * @default 'normal'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * The vertical spacing between the header, content, and footer.
	 * @default 'normal'
	 */
	rowGap?: PageLayoutSpacing;
	/**
	 * The horizontal spacing between the content and the pane or sidebar.
	 * @default 'normal'
	 */
	columnGap?: PageLayoutSpacing;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	/** Holds a `PageLayout.Header`, above the content. */
	header?: Snippet;
	/** Holds a `PageLayout.Footer`, below the content. */
	footer?: Snippet;
	/** Holds a `PageLayout.Sidebar`, beside the header, content and footer. */
	sidebar?: Snippet;
	/** Holds the `PageLayout.Content`, and a `PageLayout.Pane` beside it. */
	children?: Snippet;
};

type Divider = 'none' | 'line';

/** A divider's look, which can also be `'filled'` on narrow viewports. */
type ResponsiveDivider = Divider | ResponsiveValue<Divider, Divider | 'filled'>;

export type PageLayoutHeaderProps = {
	/** A unique label for the rendered banner landmark */
	'aria-label'?: string;
	/** An id to an element which uniquely labels the rendered banner landmark */
	'aria-labelledby'?: string;
	/**
	 * The amount of padding inside the header.
	 * @default 'none'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * The divider below the header. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'none'
	 */
	divider?: ResponsiveDivider;
	/**
	 * The divider below the header at narrow viewport widths. Use the `divider` prop with a responsive value instead.
	 * @default 'inherit'
	 * @deprecated Use the `divider` prop with a responsive value instead, as in
	 * `divider={{ regular: 'line', narrow: 'filled' }}`.
	 */
	dividerWhenNarrow?: 'inherit' | 'none' | 'line' | 'filled';
	/**
	 * Whether the header is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	children?: Snippet;
};

export type PageLayoutContentProps = {
	/**
	 * Provide an optional element type for the outermost element rendered by the component.
	 * @default 'main'
	 */
	as?: keyof HTMLElementTagNameMap;
	/** A unique label for the rendered main landmark */
	'aria-label'?: string;
	/** An id to an element which uniquely labels the rendered main landmark */
	'aria-labelledby'?: string;
	/**
	 * The maximum width of the content region.
	 * @default 'full'
	 */
	width?: 'full' | 'medium' | 'large' | 'xlarge';
	/**
	 * The amount of padding inside the content.
	 * @default 'none'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * Whether the content is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	children?: Snippet;
};

type Measurement = `${number}px`;

export type CustomWidthOptions = {
	min: Measurement;
	default: Measurement;
	max: Measurement;
};

export type PaneWidth = 'small' | 'medium' | 'large';

/** A named size, or an object with the width in its `default`. */
export type PaneWidthValue = PaneWidth | CustomWidthOptions;

export type PageLayoutPaneProps = {
	/**
	 * Which side of the page the pane is on. Accepts a responsive value to change the side at different viewport widths.
	 * @default 'end'
	 */
	position?: 'start' | 'end' | ResponsiveValue<'start' | 'end'>;
	/**
	 * Which side of the page the pane is on at narrow viewport widths. Use the `position` prop with a responsive value instead.
	 * @default 'inherit'
	 * @deprecated Use the `position` prop with a responsive value instead, as in
	 * `position={{ regular: 'start', narrow: 'end' }}`.
	 */
	positionWhenNarrow?: 'inherit' | 'start' | 'end';
	/** Id of an element that labels the pane. Required if the pane overflows and doesn't have `aria-label`. */
	'aria-labelledby'?: string;
	/** Label for the pane. Required if the pane overflows and doesn't have `aria-labelledby`. */
	'aria-label'?: string;
	/**
	 * The width of the pane, a named size or `{ min, default, max }`, of which `default` is its width.
	 * @default 'medium'
	 */
	width?: PaneWidthValue;
	/**
	 * The amount of padding inside the pane.
	 * @default 'none'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * The divider between the pane and the content. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'none'
	 */
	divider?: ResponsiveDivider;
	/**
	 * The divider between the pane and the content at narrow viewport widths. Use the `divider` prop with a responsive value instead.
	 * @default 'inherit'
	 * @deprecated Use the `divider` prop with a responsive value instead, as in
	 * `divider={{ regular: 'line', narrow: 'filled' }}`.
	 */
	dividerWhenNarrow?: 'inherit' | 'none' | 'line' | 'filled';
	/**
	 * Whether the pane sticks to the top of the viewport while the content scrolls.
	 * @default false
	 */
	sticky?: boolean;
	/**
	 * Pushes a sticky pane down to make room for a sticky header. A number is treated as pixels; use a string to include a unit, such as `'5rem'`.
	 * @default 0
	 */
	offsetHeader?: string | number;
	/**
	 * Whether the pane is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	/** Id for the pane element. */
	id?: string;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	children?: Snippet;
	/** The element that holds the pane's content, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type PageLayoutSidebarProps = {
	/** A unique label for the sidebar region. */
	'aria-label'?: string;
	/** An id to an element which uniquely labels the sidebar region. */
	'aria-labelledby'?: string;
	/**
	 * Position of the sidebar relative to the page layout. The sidebar spans the full height of the layout, adjacent to the header, content, and footer.
	 * @default 'start'
	 */
	position?: 'start' | 'end';
	/**
	 * The width of the sidebar, a named size or `{ min, default, max }`, of which `default` is its width.
	 * @default 'medium'
	 */
	width?: PaneWidthValue;
	/**
	 * The amount of padding inside the sidebar.
	 * @default 'none'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * Divider style between the sidebar and the rest of the layout.
	 * @default 'none'
	 */
	divider?: Divider;
	/**
	 * Whether the sidebar sticks to the viewport when scrolling.
	 * When enabled, the sidebar uses `position: sticky` with `top: 0` and `height: 100vh`.
	 * @default false
	 */
	sticky?: boolean;
	/**
	 * Controls sidebar behavior at narrow viewport widths (below 768px).
	 *
	 * - `'default'`: the sidebar retains its normal inline layout.
	 * - `'fullscreen'`: the sidebar expands to cover the full viewport like a dialog overlay.
	 * @default 'default'
	 */
	responsiveVariant?: 'default' | 'fullscreen';
	/**
	 * Whether the sidebar is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	/** Optional id for the sidebar element */
	id?: string;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	children?: Snippet;
	/** The element that holds the sidebar's content, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
};

export type PageLayoutFooterProps = {
	/** A unique label for the rendered contentinfo landmark */
	'aria-label'?: string;
	/** An id to an element which uniquely labels the rendered contentinfo landmark */
	'aria-labelledby'?: string;
	/**
	 * The amount of padding inside the footer.
	 * @default 'none'
	 */
	padding?: PageLayoutSpacing;
	/**
	 * The divider above the footer. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'none'
	 */
	divider?: ResponsiveDivider;
	/**
	 * The divider above the footer at narrow viewport widths. Use the `divider` prop with a responsive value instead.
	 * @default 'inherit'
	 * @deprecated Use the `divider` prop with a responsive value instead, as in
	 * `divider={{ regular: 'line', narrow: 'filled' }}`.
	 */
	dividerWhenNarrow?: 'inherit' | 'none' | 'line' | 'filled';
	/**
	 * Whether the footer is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	/** Class name for custom styling. */
	class?: ClassValue;
	style?: string;
	'data-component'?: string;
	children?: Snippet;
};

/** What the dividers between the parts take. */
export type DividerProps = {
	variant?: 'none' | 'line' | 'filled' | ResponsiveValue<'none' | 'line' | 'filled'>;
	position?: 'start' | 'end' | ResponsiveValue<'start' | 'end'>;
	class?: ClassValue;
};
