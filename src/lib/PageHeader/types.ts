import type { Snippet } from 'svelte';
import type { AriaRole, ClassValue, SvelteHTMLElements } from 'svelte/elements';
import type { HeadingLevels, HeadingProps } from '../Heading/types.js';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
import type { LinkElement, LinkProps } from '../Link/types.js';

/** The props every part of a PageHeader takes. */
export type PageHeaderChildrenProps = {
	/** Class name for custom styling. */
	class?: ClassValue;
	/**
	 * Whether the content is hidden. Accepts a responsive value to hide it at specific viewport widths.
	 * `PageHeader.ContextArea`, `PageHeader.ContextBar`, `PageHeader.ContextAreaActions`, and `PageHeader.ParentLink` are hidden on regular and wide viewports by default. `PageHeader.LeadingAction` and `PageHeader.TrailingAction` are hidden on narrow viewports by default.
	 * @default false
	 */
	hidden?: boolean | ResponsiveValue<boolean>;
	children?: Snippet;
};

export type PageHeaderProps = {
	/** A unique label for the rendered landmark. */
	'aria-label'?: string;
	/**
	 * Change the root node to another HTML element.
	 * @default 'div'
	 */
	as?: keyof HTMLElementTagNameMap;
	/** Class name for custom styling. */
	class?: ClassValue;
	/** The ARIA role to assign to the top-level node of this component. */
	role?: AriaRole;
	/**
	 * Whether to render a border below the PageHeader. The border is not rendered if the PageHeader has a `PageHeader.Navigation` child that is not hidden at the current breakpoint.
	 */
	hasBorder?: boolean;
	children?: Snippet;
	/** The root element, bound with `bind:ref`. */
	ref?: HTMLElement | null;
};

/**
 * PageHeader.ParentLink's props: a Link's, muted unless `muted` is false, with the attributes of the
 * element it draws, an a unless `as` names another.
 */
export type PageHeaderParentLinkProps<As extends keyof SvelteHTMLElements = 'a'> = Omit<
	LinkProps<As>,
	'hidden' | 'class' | 'children' | 'ref'
> &
	PageHeaderChildrenProps & {
		/** The element drawn, bound with `bind:ref`. */
		ref?: LinkElement<As> | null;
	};

export type PageHeaderTitleAreaProps = {
	/**
	 * The title size. `'medium'` is the most common page title size and suits static titles in most situations. Use `'large'` for user-generated content such as issues, pull requests, or discussions. Use `'subtitle'` when a `PageHeader.Title` is already present in the page, such as in a `SplitPageLayout`.
	 * @default 'medium'
	 */
	variant?: 'subtitle' | 'medium' | 'large' | ResponsiveValue<'subtitle' | 'medium' | 'large'>;
	/** The element drawn, bound with `bind:ref`. */
	ref?: HTMLDivElement | null;
} & PageHeaderChildrenProps;

/** TitleArea owns responsive sizing, so callers cannot override it with Heading's static variant. */
export type PageHeaderTitleProps = Omit<
	HeadingProps,
	'as' | 'variant' | 'hidden' | 'children' | 'class'
> & {
	/**
	 * Heading level to render. Standard heading attributes are forwarded to the rendered heading.
	 * @default 'h2'
	 */
	as?: HeadingLevels;
} & PageHeaderChildrenProps;

export type PageHeaderNavigationProps = {
	/**
	 * The HTML element used to render the navigation.
	 * @default 'div'
	 */
	as?: 'nav' | 'div';
	/** The `aria-label` for the navigation. Only applied when it is rendered as a `nav` element. */
	'aria-label'?: string;
	/** The `aria-labelledby` for the navigation. Only applied when it is rendered as a `nav` element. */
	'aria-labelledby'?: string;
} & PageHeaderChildrenProps;
