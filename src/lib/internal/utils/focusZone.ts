import {
	focusZone,
	FocusKeys,
	isActiveDescendantAttribute,
	type FocusZoneSettings
} from '@primer/behaviors';
import { iterateFocusableElements } from '@primer/behaviors/utils';

/**
 * Makes one tab stop of what is in `container`, where the keys in `bindKeys` move the focus from one
 * element to the next. It is Primer's useFocusZone. Returns what undoes it.
 *
 * In right-to-left text, the left arrow goes to the next element, which is on the left there.
 * @primer/behaviors' focusZone goes to the one before it, on the right (primer/react issue 9349).
 */
export function startFocusZone(container: HTMLElement, settings: FocusZoneSettings): () => void {
	const { focusableElementFilter, focusOutBehavior, getNextFocusable, reverse, strict } = settings;

	const controller = focusZone(container, {
		...settings,
		// As focusZone has it, which takes the sideways arrows too when there is a getNextFocusable.
		bindKeys:
			settings.bindKeys ??
			(getNextFocusable ? FocusKeys.ArrowAll : FocusKeys.ArrowVertical) | FocusKeys.HomeAndEnd,
		getNextFocusable(direction, from, event) {
			const isSideways = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
			// Without an element from here, focusZone finds its own.
			if (!isSideways || getComputedStyle(container).direction !== 'rtl')
				return getNextFocusable?.(direction, from, event);

			const along = direction === 'next' ? 'previous' : 'next';
			const next = getNextFocusable?.(along, from, event);
			if (next) return next;
			const elements = [...iterateFocusableElements(container, { reverse, strict })].filter(
				(element) => focusableElementFilter?.(element) ?? true
			);
			// Where another element keeps the focus, it is at the one that element names.
			const current = settings.activeDescendantControl
				? container.querySelector(`[${isActiveDescendantAttribute}]`)
				: from;
			const at = elements.indexOf(current as HTMLElement) + (along === 'next' ? 1 : -1);
			if (focusOutBehavior === 'wrap') return elements.at(at % elements.length);
			return elements[Math.min(Math.max(at, 0), elements.length - 1)];
		}
	});
	return () => controller.abort();
}
