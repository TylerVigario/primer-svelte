// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the tab stop of
// packages/react/src/TreeView/useTreeRovingTabIndex.ts, in github.com/primer/react.
//
// It departs from Primer in that it leaves alone the controls of a dialog in the tree, which Primer's
// dialogs aren't in.

const TREE_ITEM = '[role="treeitem"]';
const CURRENT_TREE_ITEM = `${TREE_ITEM}[aria-current]:not([aria-current="false"])`;
const TABBABLE_TREE_ITEM = `${TREE_ITEM}[tabindex="0"]`;

// Elements other than treeitems that would otherwise be in the tab order.
const NESTED_TABBABLE = [
	'a[href]',
	'area[href]',
	'button',
	'input:not([type="hidden"])',
	'select',
	'textarea',
	'iframe',
	'summary',
	'audio[controls]',
	'video[controls]',
	'[contenteditable]:not([contenteditable="false"])',
	'[tabindex]'
]
	.map((selector) => `${selector}:not(${TREE_ITEM}):not([tabindex="-1"])`)
	.join(',');

/**
 * Keeps one element of the tree in the tab order: the item that last had the focus, and the current one
 * or the first before any did. Controls in an item are out of it. The items themselves are drawn with a
 * `tabindex` once, and it is changed on the page, as a tree can have thousands of them.
 */
export function keepTabStop(tree: HTMLElement) {
	let tabStop: HTMLElement | null = null;

	function setTabStop(item: HTMLElement | null) {
		if (item === tabStop) return;
		tabStop?.setAttribute('tabindex', '-1');
		item?.setAttribute('tabindex', '0');
		tabStop = item;
	}

	/** The item that Tab goes to: the current one, or else the one given, or else the first. */
	const preferredItem = (candidate: HTMLElement | null = null) =>
		tree.querySelector<HTMLElement>(CURRENT_TREE_ITEM) ??
		candidate ??
		tree.querySelector<HTMLElement>(TREE_ITEM);

	function takeOut(element: Element) {
		if (element === tabStop) return;
		const dialog = element.closest('dialog');
		if (!dialog || !tree.contains(dialog)) element.setAttribute('tabindex', '-1');
	}

	const untabbable = `${NESTED_TABBABLE},${TABBABLE_TREE_ITEM}`;
	function takeOutOf(root: Element) {
		if (root.matches(untabbable)) takeOut(root);
		for (const element of root.querySelectorAll(untabbable)) takeOut(element);
	}

	const focused = document.activeElement;
	const isFocusedItem = focused instanceof HTMLElement && focused.matches(TREE_ITEM);
	setTabStop(preferredItem(isFocusedItem && tree.contains(focused) ? focused : null));
	takeOutOf(tree);

	const observer = new MutationObserver((mutations) => {
		for (const { type, target, addedNodes } of mutations) {
			// What is there can come to be in the tab order, as a link that is given its href.
			if (type === 'attributes') {
				if (target instanceof Element && target.matches(untabbable)) takeOut(target);
			} else {
				for (const node of addedNodes) if (node instanceof Element) takeOutOf(node);
			}
		}
		// Its item can be gone, as its parent is collapsed.
		if (!tabStop || !tree.contains(tabStop)) {
			tabStop = null;
			setTabStop(preferredItem());
		}
	});
	observer.observe(tree, {
		childList: true,
		subtree: true,
		attributeFilter: ['href', 'tabindex', 'contenteditable', 'controls']
	});

	return { preferredItem, setTabStop, stop: () => observer.disconnect() };
}
