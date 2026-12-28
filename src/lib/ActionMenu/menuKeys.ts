// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useMenuKeyboardNavigation.ts and useMnemonics.ts, in github.com/primer/react.
// What useMenuInitialFocus.ts does is in ActionMenuOverlay.svelte.
//
// It departs from Primer in that:
// - in right-to-left text, the right arrow closes a submenu, which is on the left of its item there. In
//   Primer's the left arrow does in either direction (primer/react issue 9376).
// - any letter or digit goes to the items that start with it, with an accent or without. Primer's only
//   looks at a to z and 0 to 9 (issue 9379).
// - an item that is added or gets another text while the menu is open has its letter too. Primer's gives
//   them out as the menu opens (issue 9380).
// - an item whose own `aria-keyshortcuts` are all of several keys, as "Meta+K" is, has the letter it starts
//   with as well. Primer's has none (issue 9381).
// - the up arrow does nothing in a menu without items. Primer's throws (its pull request 9131).
import { iterateFocusableElements } from '@primer/behaviors/utils';
import { on } from 'svelte/events';
import type { ActionMenuContext } from './ActionMenuContext.js';

export const isRtl = (element: Element) => getComputedStyle(element).direction === 'rtl';

/** The first or the last item, or none in a menu without items. */
export function itemAt(end: 'first' | 'last', container: HTMLElement): HTMLElement | undefined {
	return [...iterateFocusableElements(container)].at(end === 'first' ? 0 : -1);
}

const isLetter = (key: string) => /^[\p{L}\p{N}]$/u.test(key);

const isSameLetter = (one: string, other: string) =>
	one.localeCompare(other, undefined, { sensitivity: 'base' }) === 0;

const firstLetterOf = (item: HTMLElement) =>
	(item.textContent.trim().match(/./u)?.[0] ?? '').toLowerCase();

/** Says of each item which letter goes to it, in its aria-keyshortcuts, until what it returns is called. */
function showLetters(container: HTMLElement) {
	const given = new WeakMap<Element, string>();

	function show() {
		for (const item of iterateFocusableElements(container)) {
			const shown = item.getAttribute('aria-keyshortcuts');
			// The app's own.
			if (shown && shown !== given.get(item)) continue;
			const letter = firstLetterOf(item);
			if (letter) item.setAttribute('aria-keyshortcuts', letter);
			else item.removeAttribute('aria-keyshortcuts');
			given.set(item, letter);
		}
	}

	show();
	const observer = new MutationObserver(show);
	observer.observe(container, { characterData: true, childList: true, subtree: true });
	return () => observer.disconnect();
}

const lettersOf = (item: HTMLElement) => {
	const own = item.getAttribute('aria-keyshortcuts')?.split(' ') ?? [];
	const letters = own.filter((shortcut) => isLetter(shortcut));
	return letters.length ? letters : [firstLetterOf(item)];
};

/** Goes to the first item that has this letter, and from one that has it to the next, and around. */
function goToLetter(container: HTMLElement, letter: string) {
	const items = [...iterateFocusableElements(container)].filter((item) =>
		lettersOf(item).some((own) => isSameLetter(own, letter))
	);
	const at = items.indexOf(document.activeElement as HTMLElement);
	items.at((at + 1) % items.length)?.focus();
}

/** Listens for the keys of an open menu, but the arrows from item to item, until what it returns is called. */
export function startMenuKeys(
	container: HTMLElement,
	menu: ActionMenuContext,
	isFullscreen: () => boolean
) {
	const { anchor } = menu;

	// The focus goes back to the anchor as the menu closes, and the browser goes on from there.
	const leave = (event: KeyboardEvent) => {
		if (event.key === 'Tab' && !isFullscreen()) menu.close('tab');
	};

	const ends = [
		showLetters(container),
		on(container, 'keydown', (event) => {
			leave(event);

			const back = isRtl(container) ? 'ArrowRight' : 'ArrowLeft';
			if (menu.isSubmenu && event.key === back && !event.defaultPrevented) {
				event.preventDefault();
				menu.close('arrow-left');
			}

			if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName ?? '')) return;
			// A shortcut of the browser's or the app's.
			if (event.ctrlKey || event.altKey || event.metaKey || !isLetter(event.key)) return;
			event.stopPropagation();
			goToLetter(container, event.key);
		})
	];
	// Where the focus is still on the anchor, as in a menu without items.
	if (anchor)
		ends.push(
			on(anchor, 'keydown', (event) => {
				leave(event);
				if (event.key === 'ArrowDown') itemAt('first', container)?.focus();
				if (event.key === 'ArrowUp') itemAt('last', container)?.focus();
			})
		);
	return () => {
		for (const end of ends) end();
	};
}
