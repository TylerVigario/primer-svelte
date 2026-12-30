// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useOnEscapePress.ts, in github.com/primer/react.
//
// It departs from Primer in that an Escape that ends what an input method is composing, such as Japanese
// text, does only that (known to Primer: pull request 9120).
import { isComposing } from '../utils/isComposing.js';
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
			if (event.key === 'Escape' && !isComposing(event)) onEscape(event);
		});
	});
}
