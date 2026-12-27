// Test helpers, outside the package: what Primer draws for an AnchoredOverlay, and how to compare it with
// what the port draws.
import type { AnchoredOverlayProps } from '../lib/AnchoredOverlay/types.js';
import markup from './AnchoredOverlayMarkup.json';
import { asDrawn, asPorted } from './OverlayMarkup.js';

/** A case: an AnchoredOverlay's props, on a page where its anchor is 80 by 32 pixels, and its content 200 by 60. */
export type AnchoredOverlayCase = {
	given?: Partial<AnchoredOverlayProps>;
	/** Where the anchor is, from the left and the top of a page of 1000 by 720. */
	at?: [left: number, top: number];
	/** The height of the content. */
	height?: number;
	/** Whether the page is narrow, at 375 pixels. */
	narrow?: boolean;
	closed?: boolean;
	/** Whether the app draws the anchor itself. */
	detached?: boolean;
};

/**
 * The markup Primer React 38.50.0 has drawn in Chromium for each case in `overlays`: its anchor, and its
 * overlay without the content, which is the same in the port.
 */
export const primerMarkup: Record<string, { anchor: string; overlay: string | null }> = markup;

const sides = [
	'outside-top',
	'outside-right',
	'outside-bottom',
	'outside-left',
	'inside-top',
	'inside-right',
	'inside-bottom',
	'inside-left',
	'inside-center'
] as const;
const aligns = ['start', 'center', 'end'] as const;

const placed = sides.flatMap((side) =>
	aligns.map((align): [string, AnchoredOverlayCase] => [
		`${side}, ${align}`,
		{ given: { side, align } }
	])
);
const moved = sides.flatMap((side) =>
	aligns.map((align): [string, AnchoredOverlayCase] => [
		`${side}, ${align}, with offsets`,
		{ given: { side, align, anchorOffset: 10, alignmentOffset: 7 } }
	])
);
const corners = {
	'the top left': [0, 0],
	'the top right': [920, 0],
	'the bottom left': [0, 688],
	'the bottom right': [920, 688]
} satisfies Record<string, [number, number]>;
const cornered = Object.entries(corners).flatMap(([corner, at]) =>
	sides
		.filter((side) => side.startsWith('outside'))
		.map((side): [string, AnchoredOverlayCase] => [
			`${side}, in ${corner}`,
			{ at, given: { side } }
		])
);

const fullscreen = { narrow: 'fullscreen', regular: 'anchored' } as const;

export const overlays: Record<string, AnchoredOverlayCase> = {
	plain: {},
	closed: { closed: true },
	detached: { detached: true },
	'an id for the anchor': { given: { anchorId: 'my-anchor' } },
	...Object.fromEntries([...placed, ...moved, ...cornered]),
	'no room above or below': { height: 500 },
	'no room, seen whole': { height: 500, given: { displayInViewport: true } },
	'taller than the page': { height: 900 },
	'taller than the page, seen whole': { height: 900, given: { displayInViewport: true } },
	sizes: { given: { width: 'medium', height: 'small' } },
	'wide, on the right': { at: [900, 100], given: { width: 'large' } },
	class: { given: { class: 'mine', overlayProps: { class: 'theirs' } } },
	'the side in overlayProps': { given: { overlayProps: { anchorSide: 'outside-top' } } },
	overlayProps: {
		given: {
			overlayProps: {
				role: 'dialog',
				'aria-label': 'Mine',
				'aria-modal': 'true',
				id: 'mine',
				maxHeight: 'small',
				overflow: 'hidden',
				style: 'color: red;'
			}
		}
	},
	'a place of its own': { given: { overlayProps: { top: 5, left: 6 } } },
	'hidden by the app': { given: { overlayProps: { visibility: 'hidden' } } },
	'a data-component': {
		given: { overlayProps: { 'data-component': 'Mine' } }
	},
	pinned: { at: [400, 600], given: { pinPosition: true } },
	fullscreen: {
		narrow: true,
		at: [100, 100],
		given: { variant: fullscreen, displayCloseButton: false }
	},
	'fullscreen, on a wide page': { given: { variant: fullscreen, displayCloseButton: false } },
	'narrow, but anchored': {
		narrow: true,
		at: [100, 100],
		given: { variant: { narrow: 'anchored', regular: 'anchored' } }
	}
};

/** Primer's markup as the port draws it. */
export const asPortedOverlay = (html: string) =>
	asPorted(html).replace(/\b_r_\w+_(?=")/g, 'generated');

/** The port's markup, without what holds the height of one that is pinned, which Primer's has only later. */
export const asDrawnOverlay = (html: string) =>
	asDrawn(html)
		.replace(/; min-height: min\([\d.]+px, 100dvh\)/, '')
		.replace(/(?<= id=")[cs]\d+(?=")/, 'generated');
