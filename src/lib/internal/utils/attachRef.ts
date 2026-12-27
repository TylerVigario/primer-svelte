import { untrack } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';

/**
 * Tells `set` of the element last drawn, and of null once it is gone. The one drawn before it can go
 * later than it comes, as one that fades does.
 */
export function lastDrawn<Drawn extends Element>(set: (element: Drawn | null) => void) {
	// Not state, which gives what it was before while an element goes.
	let last: Drawn | undefined;

	return (element: Drawn) => {
		last = element;
		untrack(() => set(element));
		return () => {
			if (last === element) set(null);
		};
	};
}

/**
 * What `bind:this` does, as an attribute to spread: for an element an app draws, or one that is drawn
 * in more than one way.
 */
export function attachRef<Drawn extends Element>(set: (element: Drawn | null) => void) {
	return { [createAttachmentKey()]: lastDrawn(set) };
}
