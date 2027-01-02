// Not in @primer/react 38.50.0, whose UnderlineNav and ActionBar lose the focus where these keep it
// (primer/react issues 9569 and 9658).
import { iterateFocusableElements } from '@primer/behaviors/utils';
import { tick, untrack } from 'svelte';

export interface OverflowFocusSettings {
	/** The items of the row that there is no room for. */
	readonly clipped: readonly Element[];
	/** The element that the row's items are in, and not the button. */
	readonly row: HTMLElement | null | undefined;
	/** The button that opens the menu, which is seen only while there are items for it. */
	readonly moreButton: HTMLElement | null | undefined;
	/** The menu, while it is open. */
	readonly menu: HTMLElement | null | undefined;
	/** Closes the menu, as it has nothing in it. */
	readonly close: () => void;
}

/**
 * Keeps the focus as what has it is about to go: an item of the row or of the menu, or the menu's button. It
 * has to be called before the component draws them.
 */
export function useOverflowFocus(settings: OverflowFocusSettings) {
	$effect.pre(() => {
		const { clipped } = settings;
		const { activeElement } = document;
		const isIn = (element: Element | null | undefined) => element?.contains(activeElement);

		// To avoid an empty menu, as the window is resized or items are removed.
		if (!clipped.length) untrack(() => settings.close());

		if (clipped.some(isIn)) {
			void tick().then(() => settings.moreButton?.focus());
		} else if (untrack(() => isIn(settings.moreButton) || isIn(settings.menu))) {
			void tick().then(() => {
				if (!settings.clipped.length) focusEnd(settings.row, 'last');
				else if (!settings.menu?.contains(document.activeElement)) focusEnd(settings.menu, 'first');
			});
		}
	});
}

function focusEnd(container: HTMLElement | null | undefined, end: 'first' | 'last') {
	const elements = container ? [...iterateFocusableElements(container)] : [];
	elements.at(end === 'first' ? 0 : -1)?.focus();
}
