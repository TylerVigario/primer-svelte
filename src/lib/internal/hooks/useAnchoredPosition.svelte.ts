// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useAnchoredPosition.ts, in github.com/primer/react.
//
// It departs from Primer in that:
// - in right-to-left text, `start` is the anchor's right edge, and `end` its left one. Primer's are
//   the left and the right one in either direction (primer/react issue 9360).
// - it places the element again as its anchor changes size. Primer's waits for something else to
//   change, such as a scroll (issue 9361).
// - it does as the window changes only in height too, and as a setting such as `side` changes. Primer's
//   will too, with its pull request 8725.
// - it tells of the first place, and then of each other one. Primer's tells of the first one several
//   times, and not of one on another side (issue 9362).
// - what is pinned still grows with its content, and is as high as its content once it is elsewhere.
//   Primer's keeps the height it was pinned to, and has its content scroll in it (issue 9363).
import {
	getAnchoredPosition,
	type AnchorAlignment,
	type AnchorPosition,
	type AnchorSide,
	type PositionSettings
} from '@primer/behaviors';
import { untrack } from 'svelte';
import { followAnchor } from '../utils/followAnchor.js';

export interface UseAnchoredPositionSettings extends Partial<
	Pick<
		PositionSettings,
		'side' | 'align' | 'anchorOffset' | 'alignmentOffset' | 'displayInViewport'
	>
> {
	/** The element it is placed beside. */
	readonly anchor: HTMLElement | null | undefined;
	/** The element placed, while there is one. */
	readonly floating: HTMLElement | null | undefined;
	/** Whether to keep its height above the anchor as its content shrinks, so that it stays where it is. */
	readonly pinPosition?: boolean;
	readonly onPositionChange?: (position: AnchorPosition) => void;
}

const opposite: Record<AnchorAlignment, AnchorAlignment> = {
	start: 'end',
	center: 'center',
	end: 'start'
};

/** Whether the alignment on this side of the anchor is along the lines of text. */
const isAlongText = (side: AnchorSide) => /(top|bottom)$/.test(side);

/** Where the element goes, where `start` is the start of the anchor's text. */
function getPosition(
	floating: HTMLElement,
	anchor: HTMLElement,
	settings: Partial<PositionSettings> & Pick<PositionSettings, 'side' | 'align'>
): AnchorPosition {
	const place = (side: AnchorSide, align: AnchorAlignment) =>
		getAnchoredPosition(floating, anchor, { ...settings, side, align });
	const { side, align } = settings;
	if (getComputedStyle(anchor).direction !== 'rtl') return place(side, align);

	const position = place(side, opposite[align]);
	// Beside the anchor, the alignment is from top to bottom.
	if (!isAlongText(position.anchorSide)) return place(position.anchorSide, align);
	return { ...position, anchorAlign: opposite[position.anchorAlign] };
}

/**
 * Whether it stays where it was. Browsers lay out in steps of 1/64 of a pixel or more, and less than that is
 * a rounding error, as in what Safari measures while an element slides in.
 */
const isSamePlace = (one: AnchorPosition, other: AnchorPosition) =>
	one.anchorSide === other.anchorSide &&
	one.anchorAlign === other.anchorAlign &&
	Math.abs(one.top - other.top) < 1 / 64 &&
	Math.abs(one.left - other.left) < 1 / 64;

/** Where an element goes beside its anchor, for as long as there are both. */
export function useAnchoredPosition(settings: UseAnchoredPositionSettings) {
	let position = $state.raw<AnchorPosition>();
	let pinnedHeight = $state<number>();

	// Each apart, so that it is placed again for another one, and not for any other prop.
	const side = $derived(settings.side ?? 'outside-bottom');
	const align = $derived(settings.align ?? 'start');
	const anchorOffset = $derived(settings.anchorOffset);
	const alignmentOffset = $derived(settings.alignmentOffset);
	const displayInViewport = $derived(settings.displayInViewport);
	const pinPosition = $derived(settings.pinPosition);
	const anchor = $derived(settings.anchor);
	const floating = $derived(settings.floating);

	$effect(() => {
		if (!floating || !anchor) return;
		return () => {
			position = undefined;
			pinnedHeight = undefined;
		};
	});

	$effect(() => {
		if (!floating || !anchor) return;
		const [placed, beside] = [floating, anchor];
		const placement = { side, align, anchorOffset, alignmentOffset, displayInViewport };
		const pins = pinPosition;

		function place() {
			const next = getPosition(placed, beside, placement);
			// It then never shrinks, and is as high as this only until its content is higher.
			pinnedHeight =
				pins && next.anchorSide.endsWith('top')
					? parseFloat(getComputedStyle(placed).height)
					: undefined;
			if (position && isSamePlace(position, next)) return;
			position = next;
			settings.onPositionChange?.(next);
		}

		untrack(place);
		return followAnchor(beside, placed, place);
	});

	return {
		get position() {
			return position;
		},
		/** The least height that keeps it in place, in pixels. */
		get pinnedHeight() {
			return pinnedHeight;
		}
	};
}
