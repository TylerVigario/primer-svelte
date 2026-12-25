import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

/** The attributes a Pagination gives a page. */
export type PageAttributes = {
	/** Where the page is. Previous on the first page, and Next on the last, have none. */
	href?: string;
	rel?: 'prev' | 'next';
	role?: 'presentation';
	'aria-label'?: string;
	'aria-current'?: 'page';
	'aria-hidden'?: 'true';
	'aria-disabled'?: 'true';
	onclick?: (event: MouseEvent) => void;
};

/** What a Pagination hands its `renderPage` for each page, and for Previous and Next. */
export type PageProps = Omit<PageAttributes, 'role'> & {
	/** What the page shows: its number, or Previous or Next with its icon. */
	children: Snippet;
	/** Page number */
	number: number;
	/** Default styles for the page number */
	class: string;
	/** Stable selector for testing and styling */
	'data-component': 'Pagination.Page';
};

export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
	/** The total number of pages. */
	pageCount: number;
	/** The currently selected page. */
	currentPage: number;
	/** Called with event and page number when a page is clicked. */
	onPageChange?: (event: MouseEvent, n: number) => void;
	/** A function to generate links based on page number. Defaults to linking to `#<page number>`. */
	hrefBuilder?: (n: number) => string;
	/**
	 * How many pages to always show at the left and right of the component.
	 *
	 * @default 1
	 */
	marginPageCount?: number;
	/**
	 * Whether or not to show the individual page links. Given for some viewport ranges, a wide
	 * viewport goes by `regular` unless `wide` is given, and they show in any other range not given.
	 *
	 * @default true
	 */
	showPages?: boolean | ResponsiveValue<boolean>;
	/**
	 * How many pages to display on each side of the currently selected page.
	 *
	 * @default 2
	 */
	surroundingPageCount?: number;
	/**
	 * Draws each page link, and Previous and Next, in place of the component's own. It is given the
	 * link's props, with what it shows as its `children`, and the page's `number`.
	 */
	renderPage?: Snippet<[PageProps]>;
	'data-component'?: string;
};
