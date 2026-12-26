// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useOnEscapePress.ts, in github.com/primer/react.
import { createDocumentHandlers } from './documentHandlers.js';

const takePlace = createDocumentHandlers('keydown');

/**
 * Calls `onEscape` when Escape is pressed while `active` returns true. The last component created
 * is asked first, and its `preventDefault()` keeps the press from the others.
 */
export function useOnEscapePress(active: () => boolean, onEscape: (event: KeyboardEvent) => void) {
	const listen = takePlace();
	$effect(() => {
		if (!active()) return;
		return listen((event) => {
			if (event.key === 'Escape') onEscape(event);
		});
	});
}
