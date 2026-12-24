import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

type GapScale = 'none' | 'tight' | 'condensed' | 'cozy' | 'normal' | 'spacious';
type Gap = GapScale | ResponsiveValue<GapScale>;

type DirectionScale = 'horizontal' | 'vertical';
type Direction = DirectionScale | ResponsiveValue<DirectionScale>;

type AlignScale = 'stretch' | 'start' | 'center' | 'end' | 'baseline';
type Align = AlignScale | ResponsiveValue<AlignScale>;

type WrapScale = 'wrap' | 'nowrap' | 'balance';
type Wrap = WrapScale | ResponsiveValue<WrapScale>;

type JustifyScale = 'start' | 'center' | 'end' | 'space-between' | 'space-evenly';
type Justify = JustifyScale | ResponsiveValue<JustifyScale>;

type PaddingScale = 'none' | 'tight' | 'condensed' | 'cozy' | 'normal' | 'spacious';
type Padding = PaddingScale | ResponsiveValue<PaddingScale>;

type StackOwnProps<As extends keyof HTMLElementTagNameMap> = {
	/**
	 * The element drawn: a div unless another is named.
	 *
	 * @default 'div'
	 */
	as?: As;
	/** Specify the gap between children elements in the stack */
	gap?: Gap;
	/**
	 * Specify the direction for the stack container
	 *
	 * @default 'vertical'
	 */
	direction?: Direction;
	/**
	 * Specify the alignment between items in the cross-axis of the direction
	 *
	 * @default 'stretch'
	 */
	align?: Align;
	/**
	 * Specify whether items are forced onto one line or can wrap onto multiple lines
	 *
	 * @default 'nowrap'
	 */
	wrap?: Wrap;
	/**
	 * Specify how items will be distributed in the stacking direction
	 *
	 * @default 'start'
	 */
	justify?: Justify;
	/**
	 * Specify the padding of the stack container
	 *
	 * @default 'none'
	 */
	padding?: Padding;
	/**
	 * Specify the block (vertical) padding of the stack container. Overrides the block axis of
	 * `padding` when both are set.
	 */
	paddingBlock?: Padding;
	/**
	 * Specify the inline (horizontal) padding of the stack container. Overrides the inline axis of
	 * `padding` when both are set.
	 */
	paddingInline?: Padding;
	children?: Snippet;
	/** The element drawn, bound with `bind:ref`. */
	ref?: HTMLElementTagNameMap[As] | null;
};

export type StackProps<As extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap> =
	StackOwnProps<As> & Omit<HTMLAttributes<HTMLElement>, keyof StackOwnProps<As>>;

type StackItemOwnProps<As extends keyof HTMLElementTagNameMap> = {
	/**
	 * The element drawn: a div unless another is named.
	 *
	 * @default 'div'
	 */
	as?: As;
	/**
	 * Allow item to keep size or expand to fill the available space
	 *
	 * @default false
	 */
	grow?: boolean | ResponsiveValue<boolean>;
	/**
	 * Allow item to keep size or shrink to fit the available space
	 *
	 * @default true
	 */
	shrink?: boolean | ResponsiveValue<boolean>;
	children?: Snippet;
	/** The element drawn, bound with `bind:ref`. */
	ref?: HTMLElementTagNameMap[As] | null;
};

export type StackItemProps<As extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap> =
	StackItemOwnProps<As> & Omit<HTMLAttributes<HTMLElement>, keyof StackItemOwnProps<As>>;
