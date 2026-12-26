// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useOnOutsideClick.tsx, in github.com/primer/react.
import { createDocumentHandlers } from './documentHandlers.js';

// It captures the event to see each one, whatever handles it on the page.
const takePlace = createDocumentHandlers('mousedown', { capture: true });

export interface UseOnOutsideClickSettings {
	/** Whether to wait for clicks. */
	active: () => boolean;
	/** What a click is outside of. */
	container: () => HTMLElement | null | undefined;
	/** Elements outside of it on which a click doesn't count. */
	ignored: () => readonly (HTMLElement | null | undefined)[];
	/** Called as the button goes down. */
	onClickOutside: (event: MouseEvent) => void;
}

/**
 * Calls `onClickOutside` with a click outside of the container while `active` returns true. The last
 * component created is asked first, and one the click is inside of keeps it from the others.
 */
export function useOnOutsideClick(settings: UseOnOutsideClickSettings) {
	const listen = takePlace();
	$effect(() => {
		if (!settings.active()) return;
		return listen((event) => {
			// Not the right button, nor the wheel.
			if (event.button > 0) return true;
			const inside = [settings.container(), ...settings.ignored()];
			if (inside.some((element) => element?.contains(event.target as Node))) return true;
			settings.onClickOutside(event);
		});
	});
}
