// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): OverflowObserverProvider and useIsClipped in
// packages/react/src/internal/components/OverflowObserverProvider.tsx and
// packages/react/src/internal/hooks/useOverflowObserver.ts, and what UnderlineNav and ActionBar use of
// packages/react/src/utils/descendant-registry.tsx, in github.com/primer/react.
//
// It departs from Primer in that it is one hook, which keeps the items along with which of them are clipped.
// Primer's puts its items in order by drawing all of them again as one is added. This asks the page.
import { untrack } from 'svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';

/** Which items of a row that wraps are on the lines that its container cuts off. */
export interface ClippedItems<Item> {
	/** All items by their elements, in the order they were added. */
	readonly all: ReadonlyMap<Element, Item>;
	/** The items that are cut off with their elements, in the order they are on the page. */
	readonly clipped: [element: Element, item: Item][];
	has: (element: Element | null | undefined) => boolean;
	/** Adds an item, until what it returns is called. */
	add: (element: Element, item: Item) => () => void;
	/** Attaches to the container. */
	follow: (container: Element) => () => void;
}

/** Follows which items their container cuts off. */
export function useClippedItems<Item>(): ClippedItems<Item> {
	const all = new SvelteMap<Element, Item>();
	const clipped = new SvelteSet<Element>();
	let observer: IntersectionObserver | undefined;

	return {
		all,
		get clipped() {
			// Asked each time, as the page can put them in another order without any coming or going.
			return inPageOrder(clipped).map((element): [Element, Item] => [element, all.get(element)!]);
		},
		has: (element) => Boolean(element && clipped.has(element)),
		add(element, item) {
			all.set(element, item);
			observer?.observe(element);
			return () => {
				observer?.unobserve(element);
				clipped.delete(element);
				all.delete(element);
			};
		},
		follow(root) {
			observer = new IntersectionObserver(
				(entries) => {
					// Those of an item that is gone can still come.
					for (const entry of entries) {
						if (isCutOff(entry) && all.has(entry.target)) clipped.add(entry.target);
						else clipped.delete(entry.target);
					}
				},
				{ root, threshold: [0, 0.95] }
			);
			for (const element of untrack(() => [...all.keys()])) observer.observe(element);
			// Safari scrolls to what has just got the focus, also where that is on a line that is cut off by then.
			const stay = () => (root.scrollTop = 0);
			root.addEventListener('scroll', stay);
			return () => {
				root.removeEventListener('scroll', stay);
				observer?.disconnect();
				observer = undefined;
			};
		}
	};
}

/** These elements, in the order they are on the page. */
export const inPageOrder = (elements: Iterable<Element>) =>
	[...elements].sort((one, other) =>
		one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
	);

/**
 * Items are fully visible or not at all, but in some scenarios the layout isn't perfectly accurate (ie, in
 * Safari with extra-large text size), so up to 5% of one can be clipped before it counts.
 */
function isCutOff({ isIntersecting, intersectionRatio }: IntersectionObserverEntry) {
	return !isIntersecting || intersectionRatio < 0.95;
}
