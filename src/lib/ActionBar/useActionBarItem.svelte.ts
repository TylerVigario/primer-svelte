// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): useActionBarItem in
// packages/react/src/ActionBar/ActionBar.tsx, in github.com/primer/react.
import type { Snippet } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { attachRef } from '../internal/utils/attachRef.js';
import { barOf } from './ActionBarContext.js';

/** What a part of an ActionBar needs to go into the menu, where `inMenu` draws it. */
export function useActionBarItem(name: string, inMenu: Snippet) {
	const bar = barOf(name);
	let element = $state.raw<HTMLElement | null>(null);
	const isOverflowing = $derived(bar.isOverflowing(element));

	// Attached rather than bound, as an IconButton is another element once it has a tooltip, or none.
	const attached = {
		...attachRef<HTMLElement>((drawn) => (element = drawn)),
		[createAttachmentKey()]: (drawn: HTMLElement) => bar.add(drawn, inMenu)
	};
	const attributes = $derived({
		'data-overflowing': isOverflowing ? '' : undefined,
		...attached
	});

	return {
		bar,
		get element() {
			return element;
		},
		get isOverflowing() {
			return isOverflowing;
		},
		/** For the element that it draws in the bar. */
		get attributes() {
			return attributes;
		}
	};
}
