// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the handlers of Root and Item in
// packages/react/src/TreeView/TreeView.tsx, and useTreeRovingTabIndex.ts, useRovingTabIndex.ts and
// useTypeahead.ts beside it, in github.com/primer/react.
//
// What it departs from Primer in is in TreeView.svelte and TreeViewItem.svelte.
import { on } from 'svelte/events';
import { isRtl } from '../ActionMenu/menuKeys.js';
import { keepTabStop } from './tabStop.js';
import type { Tree, TreeItem } from './TreeViewContext.js';

const TREE_ITEM = '[role="treeitem"]';

// A press or a key in one of these is the control's own. An item is among them, by its tabindex, so that
// the closest one tells whether it was on the item itself.
const CONTROL = [
	'a[href]',
	'audio[controls]',
	'button',
	'dialog',
	'iframe',
	'input',
	'label',
	'select',
	'summary',
	'textarea',
	'video[controls]',
	'[contenteditable]:not([contenteditable="false"])',
	'[popover]',
	'[tabindex]',
	'.TreeViewItemTrailingAction'
].join(',');

/** How long after a letter another one goes on with it, in milliseconds. */
const SEARCH_PAUSE = 300;

const closest = (event: Event, selector: string) =>
	event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;

/** How many items there is room for in what scrolls the tree, or in the window. */
function pageSize(tree: HTMLElement, row: Element | null | undefined) {
	const scrolls = (element: Element) =>
		element.scrollHeight > element.clientHeight && getComputedStyle(element).overflowY !== 'hidden';
	let scroller: Element | null = tree;
	while (scroller && scroller !== document.body && !scrolls(scroller))
		scroller = scroller.parentElement;
	const room = scroller && scroller !== document.body ? scroller.clientHeight : window.innerHeight;
	return Math.max(1, Math.floor(room / (row?.getBoundingClientRect().height || 32)));
}

/** Has a tree's items answer to the mouse and the keyboard. Returns what ends it. */
export function watchTree(tree: HTMLElement, { items }: Tree) {
	const { preferredItem, setTabStop, stop } = keepTabStop(tree);
	const allItems = () => [...tree.querySelectorAll<HTMLElement>(TREE_ITEM)];

	/** The item that an event is on, and not on a control in it, or an item or a dialog inside it. */
	const pressedItem = (event: Event) => items.get(closest(event, CONTROL) ?? tree);
	/** The item that an event is on or in the row of. */
	const itemAround = (event: Event) => items.get(closest(event, `${TREE_ITEM},dialog`) ?? tree);

	function select(item: TreeItem, event: MouseEvent | KeyboardEvent) {
		if (item.onSelect) item.onSelect(event);
		else item.setExpanded(!item.isExpanded);
	}

	function onClick(event: MouseEvent) {
		const item = pressedItem(event);
		if (!item || event.defaultPrevented) return;
		if (!closest(event, '.TreeViewItemToggle')) return select(item, event);
		item.setExpanded(!item.isExpanded);
		// The chevron of a link doesn't follow it.
		event.preventDefault();
	}

	function onAuxclick(event: MouseEvent) {
		if (event.button === 1 && !event.defaultPrevented) pressedItem(event)?.onSelect?.(event);
	}

	// Coalesces the scrolling that a key held down asks for into one for each frame.
	let frame = 0;
	function scrollIntoView(row: Element | null | undefined) {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			if (row?.isConnected) row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		});
	}

	let isPressed = false;

	function onFocusin(event: FocusEvent) {
		const { target, relatedTarget: from } = event;
		const item = target instanceof HTMLElement && items.has(target) ? target : null;

		// As the focus comes in from elsewhere with the keyboard, it goes to the current item. A press has it
		// where it was made.
		if (item && from instanceof Element && !tree.contains(from) && !isPressed) {
			const preferred = preferredItem(item);
			if (preferred && preferred !== item) return preferred.focus({ preventScroll: true });
		}
		if (item) setTabStop(item);

		const around = itemAround(event);
		around?.setFocused(true);
		if (around) scrollIntoView(around.element?.firstElementChild);
	}

	/** Where a key goes to from an item. */
	function destination(key: string, from: HTMLElement): HTMLElement | null | undefined {
		const all = allItems();
		const at = all.indexOf(from);
		switch (key) {
			case 'ArrowUp':
				return all[at - 1];
			case 'ArrowDown':
				return all[at + 1];
			case 'Home':
				return all[0];
			case 'End':
				return all.at(-1);
			case 'PageUp':
				return all[Math.max(0, at - pageSize(tree, all[0]?.firstElementChild))];
			case 'PageDown':
				return all[Math.min(all.length - 1, at + pageSize(tree, all[0]?.firstElementChild))];
		}
	}

	function firstItemIn(item: TreeItem) {
		const all = allItems();
		const next = all[all.indexOf(item.element!) + 1];
		return next && items.get(next)?.parent === item ? next : undefined;
	}

	let search = '';
	let searchPause: ReturnType<typeof setTimeout> | undefined;

	function searchFor(letter: string, from: HTMLElement) {
		search += letter;
		clearTimeout(searchPause);
		searchPause = setTimeout(() => (search = ''), SEARCH_PAUSE);

		// From the item that has the focus on, which a new search leaves, and around to it again.
		const all = allItems();
		const at = all.indexOf(from) + (search.length === 1 ? 1 : 0);
		const sought = search.toLowerCase();
		[...all.slice(at), ...all.slice(0, at)]
			.find((element) => items.get(element)?.name.toLowerCase().startsWith(sought))
			?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		const { key, target, altKey, ctrlKey, metaKey, shiftKey } = event;
		if (event.defaultPrevented || !(target instanceof HTMLElement)) return;

		const item = items.get(target);
		if (!item) {
			// Keeps the page from scrolling away from a button in an item.
			const isMovement = /^(Arrow|Page|Home$|End$)/.test(key);
			if (isMovement && target.matches('a, button') && itemAround(event)) event.preventDefault();
			return;
		}

		const go = (to: HTMLElement | null | undefined) => {
			to?.focus({ preventScroll: true });
			event.preventDefault();
		};

		switch (key) {
			case 'Enter':
			case ' ':
				// The browser makes a click of these on a button, and of Enter on a link.
				if (target.matches(key === 'Enter' ? 'a[href], button' : 'button')) return;
				// Keeps Space from scrolling the page.
				event.preventDefault();
				if (target.matches('a[href]')) target.click();
				else select(item, event);
				return;
			case 'ArrowLeft':
			case 'ArrowRight': {
				// The browser's own, such as to go back.
				if (altKey || metaKey) return;
				const isForwards = (key === 'ArrowRight') !== isRtl(tree);
				if (item.isExpanded === isForwards)
					return go(isForwards ? firstItemIn(item) : item.parent?.element);
				item.setExpanded(isForwards);
				return go(null);
			}
			case 'Backspace':
				return go(item.parent?.element);
			case 'ArrowUp':
			case 'ArrowDown':
			case 'Home':
			case 'End':
			case 'PageUp':
			case 'PageDown':
				return go(destination(key, target));
		}

		if (key.toLowerCase() === 'u' && shiftKey && (ctrlKey || metaKey)) {
			if (item.runActions()) event.preventDefault();
			return;
		}
		if (key.length > 1 || ctrlKey || altKey || metaKey) return;
		searchFor(key, target);
		// Not one of the page's own shortcuts.
		event.preventDefault();
		event.stopPropagation();
	}

	const ends = [
		on(tree, 'click', onClick),
		on(tree, 'auxclick', onAuxclick),
		on(tree, 'keydown', onKeydown),
		on(tree, 'focusin', onFocusin),
		on(tree, 'focusout', (event) => itemAround(event)?.setFocused(false)),
		on(tree, 'mousedown', () => (isPressed = true)),
		on(document, 'mouseup', () => (isPressed = false)),
		stop,
		() => cancelAnimationFrame(frame),
		() => clearTimeout(searchPause)
	];
	return () => {
		for (const end of ends) end();
	};
}
