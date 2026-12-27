// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/internal/animateOverlay.ts, in github.com/primer/react.
import type { AnchorSide } from '@primer/behaviors';

/** Where the overlay comes from, along each axis, by the side of the anchor it is on. */
function getStart(anchorSide?: AnchorSide): [x: number, y: number] {
	if (anchorSide?.endsWith('bottom')) return [0, -1];
	if (anchorSide?.endsWith('top')) return [0, 1];
	if (anchorSide?.endsWith('right')) return [-1, 0];
	if (anchorSide?.endsWith('left')) return [1, 0];
	return [0, 0];
}

/** Slides the overlay away from the side of the anchor it is on, for someone who hasn't asked for less motion. */
export function animateOverlay(
	overlay: HTMLElement,
	anchorSide?: AnchorSide
): Animation | undefined {
	const [x, y] = getStart(anchorSide);
	if ((!x && !y) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	return overlay.animate(
		{ transform: [`translate(${8 * x}px, ${8 * y}px)`, 'translate(0, 0)'] },
		{ duration: 200, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' }
	);
}
