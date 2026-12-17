import type { Component } from 'svelte';
import type { SVGAttributes } from 'svelte/elements';

/** One drawing of an icon at its natural height: its width, and its paths. */
export interface Drawing {
	readonly width: number;
	readonly paths: readonly SVGAttributes<SVGPathElement>[];
}

/** An icon's drawings, by natural height. */
export type Drawings = Readonly<Record<number, Drawing>>;

export type IconProps = Omit<SVGAttributes<SVGSVGElement>, 'size'> & {
	/** 'small' is 16px, 'medium' 32px and 'large' 64px. */
	size?: number | 'small' | 'medium' | 'large';
	/** Drawn as the icon's `<title>`. */
	title?: string;
	verticalAlign?: 'middle' | 'text-bottom' | 'text-top' | 'top' | 'unset';
	/** The `<svg>` element, bound with `bind:ref`. */
	ref?: SVGSVGElement | null;
};

/** An Octicon component, such as `AlertIcon`. */
export type Icon = Component<IconProps, object, 'ref'>;
