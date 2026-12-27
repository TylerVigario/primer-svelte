import { focusZone, type FocusKeys } from '@primer/behaviors';
import { iterateFocusableElements } from '@primer/behaviors/utils';

/**
 * Makes one tab stop of what is in `container`, where the keys in `bindKeys` move the focus from one
 * element to the next, and from the last to the first. It is Primer's useFocusZone, with a
 * `focusOutBehavior` of "wrap". Returns what undoes it.
 *
 * In right-to-left text, the left arrow goes to the next element, which is on the left there.
 * @primer/behaviors' focusZone goes to the one before it, on the right (primer/react issue 9349).
 */
export function startFocusZone(container: HTMLElement, bindKeys: FocusKeys): () => void {
	const controller = focusZone(container, {
		bindKeys,
		focusOutBehavior: 'wrap',
		getNextFocusable(_direction, from, { key }) {
			const isSideways = key === 'ArrowLeft' || key === 'ArrowRight';
			// Without an element from here, focusZone finds its own.
			if (!isSideways || getComputedStyle(container).direction !== 'rtl') return undefined;

			const elements = [...iterateFocusableElements(container)];
			const at = elements.indexOf(from as HTMLElement);
			return key === 'ArrowLeft' ? (elements[at + 1] ?? elements[0]) : elements.at(at - 1);
		}
	});
	return () => controller.abort();
}
