// The types of SplitPageLayout's props: those of PageLayout's parts, with the defaults that differ.
import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type {
	PageLayoutContentProps,
	PageLayoutFooterProps,
	PageLayoutHeaderProps,
	PageLayoutPaneProps,
	PageLayoutSidebarProps
} from '../PageLayout/types.js';

export type SplitPageLayoutProps = {
	/** Class name for custom styling. */
	class?: ClassValue;
	/** Holds a `SplitPageLayout.Header`, above the content. */
	header?: Snippet;
	/** Holds a `SplitPageLayout.Footer`, below the content. */
	footer?: Snippet;
	/** Holds a `SplitPageLayout.Sidebar`, beside the header, content and footer. */
	sidebar?: Snippet;
	/** Holds the `SplitPageLayout.Content`, and a `SplitPageLayout.Pane` beside it. */
	children?: Snippet;
};

export type SplitPageLayoutHeaderProps = Omit<PageLayoutHeaderProps, 'padding' | 'divider'> & {
	/**
	 * The amount of padding inside the header.
	 * @default 'normal'
	 */
	padding?: PageLayoutHeaderProps['padding'];
	/**
	 * The divider below the header. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'line'
	 */
	divider?: PageLayoutHeaderProps['divider'];
};

export type SplitPageLayoutContentProps = Omit<PageLayoutContentProps, 'width' | 'padding'> & {
	/**
	 * The maximum width of the content region.
	 * @default 'large'
	 */
	width?: PageLayoutContentProps['width'];
	/**
	 * The amount of padding inside the content.
	 * @default 'normal'
	 */
	padding?: PageLayoutContentProps['padding'];
};

export type SplitPageLayoutPaneProps = Omit<
	PageLayoutPaneProps,
	'position' | 'sticky' | 'padding' | 'divider'
> & {
	/**
	 * Which side of the page the pane is on. Accepts a responsive value to change the side at different viewport widths.
	 * @default 'start'
	 */
	position?: PageLayoutPaneProps['position'];
	/**
	 * Whether the pane sticks to the top of the viewport while the content scrolls.
	 * @default true
	 */
	sticky?: PageLayoutPaneProps['sticky'];
	/**
	 * The amount of padding inside the pane.
	 * @default 'normal'
	 */
	padding?: PageLayoutPaneProps['padding'];
	/**
	 * The divider between the pane and the content. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'line'
	 */
	divider?: PageLayoutPaneProps['divider'];
};

export type SplitPageLayoutSidebarProps = Omit<PageLayoutSidebarProps, 'padding' | 'divider'> & {
	/**
	 * The amount of padding inside the sidebar.
	 * @default 'normal'
	 */
	padding?: PageLayoutSidebarProps['padding'];
	/**
	 * Divider style between the sidebar and the rest of the layout.
	 * @default 'line'
	 */
	divider?: PageLayoutSidebarProps['divider'];
};

export type SplitPageLayoutFooterProps = Omit<PageLayoutFooterProps, 'padding' | 'divider'> & {
	/**
	 * The amount of padding inside the footer.
	 * @default 'normal'
	 */
	padding?: PageLayoutFooterProps['padding'];
	/**
	 * The divider above the footer. Accepts a responsive value, where `'filled'` is also available at the narrow breakpoint.
	 * @default 'line'
	 */
	divider?: PageLayoutFooterProps['divider'];
};
