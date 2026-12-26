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

/** A named size, or an object with the width in its `default`, and the bounds of a resizable one. */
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
	 * The width of the pane, a named size or `{ min, default, max }`.
	 *
	 * When `resizable` is enabled, this defines the default width and the constraints (min/max bounds
	 * for dragging). Use `currentWidth` to control the displayed width.
	 * @default 'medium'
	 */
	width?: PaneWidthValue;
	/**
	 * Minimum width of the pane in pixels when `resizable` is `true`. A custom `width` has its own.
	 * @default 256
	 */
	minWidth?: number;
	/**
	 * Whether the pane can be resized by the user, by dragging the divider or with the arrow keys on it.
	 * Its width is kept in localStorage unless `currentWidth` or `onResizeEnd` is given.
	 *
	 * A server can't read localStorage, so what it draws may have another width until the page is
	 * hydrated. Give it a `currentWidth` the server knows, as from a cookie, to avoid that.
	 * @default false
	 */
	resizable?: boolean;
	/**
	 * The localStorage key for the pane's width. Panes with the same key share a width.
	 * @default 'paneWidth'
	 */
	widthStorageKey?: string;
	/**
	 * Called with the new width in pixels when it was resized: once a drag ends, or an arrow key is let go.
	 */
	onResizeEnd?: (width: number) => void;
	/**
	 * The current width in pixels, for an app that keeps the width itself. Bind it with
	 * `bind:currentWidth`, or pass it and take the new width from `onResizeEnd`. `width` is still the
	 * default that a double-click goes back to. Leave it `undefined` until the app has a width.
	 */
	currentWidth?: number;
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
	 * The width of the sidebar, a named size or `{ min, default, max }`.
	 *
	 * When `resizable` is enabled, this defines the default width and the constraints (min/max bounds
	 * for dragging). Use `currentWidth` to control the displayed width.
	 * @default 'medium'
	 */
	width?: PaneWidthValue;
	/**
	 * Minimum width of the sidebar in pixels when `resizable` is `true`. A custom `width` has its own.
	 * @default 256
	 */
	minWidth?: number;
	/**
	 * Whether the sidebar can be resized by the user, by dragging the divider or with the arrow keys on it.
	 * Its width isn't kept by default. Bind `currentWidth`, or give it a `widthStorageKey`.
	 * @default false
	 */
	resizable?: boolean;
	/**
	 * The localStorage key to keep the sidebar's width under, unless `currentWidth` or `onResizeEnd` is
	 * given. Without one, localStorage isn't used.
	 */
	widthStorageKey?: string;
	/**
	 * Called with the new width in pixels when it was resized: once a drag ends, or an arrow key is let go.
	 */
	onResizeEnd?: (width: number) => void;
	/**
	 * The current width in pixels, for an app that keeps the width itself. Bind it with
	 * `bind:currentWidth`, or pass it and take the new width from `onResizeEnd`. `width` is still the
	 * default that a double-click goes back to. Leave it `undefined` until the app has a width.
	 */
	currentWidth?: number;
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

export type VerticalDividerProps = DividerProps & {
	/** Holds the handle of a pane or sidebar that can be resized. */
	children?: Snippet;
};

/** What the handle that resizes a pane takes. */
export type DragHandleProps = {
	/** Called once when a drag starts, with the pointer's position and the handle. */
	onDragStart: (clientX: number, handle: HTMLElement) => void;
	/** Called for each step, with the pointer's position, or with pixels to widen by for a key. */
	onDrag: (value: number, isKeyboard: boolean) => void;
	/** Called when the drag is over, or the key let go. */
	onDragEnd: () => void;
	/** Resets the width. */
	ondblclick?: () => void;
	'aria-valuemin': number;
	'aria-valuemax': number;
	'aria-valuenow': number;
	/** Whether it is being dragged, or an arrow key held on it. */
	dragging?: boolean;
};
