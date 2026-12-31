// What useClippedItems asks of an IntersectionObserver, and does with what it says. UnderlineNav's tests have a
// real one.
import { flushSync } from 'svelte';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useClippedItems } from './useClippedItems.svelte.js';

class Observer {
	static last: Observer;
	followed = new Set<Element>();
	tell: (entries: Partial<IntersectionObserverEntry>[]) => void;
	options: IntersectionObserverInit;
	constructor(tell: Observer['tell'], options: IntersectionObserverInit) {
		[this.tell, this.options] = [tell, options];
		Observer.last = this;
	}
	observe(element: Element) {
		this.followed.add(element);
	}
	unobserve(element: Element) {
		this.followed.delete(element);
	}
	disconnect() {
		this.followed.clear();
	}
}

const row = document.createElement('div');
row.innerHTML = '<i></i><b></b><u></u>';
const [one, two, three] = row.children;

beforeEach(() => vi.stubGlobal('IntersectionObserver', Observer));
afterEach(() => vi.unstubAllGlobals());

const shown = (target: Element, intersectionRatio: number) => ({
	target,
	isIntersecting: intersectionRatio > 0,
	intersectionRatio
});

it('useClippedItems follows the items there are before its container, and those that come', () => {
	const items = useClippedItems<string>();
	const remove = items.add(one, 'one');
	const stop = items.follow(row);
	const { last } = Observer;
	expect(last.options).toEqual({ root: row, threshold: [0, 0.95] });
	items.add(two, 'two');
	expect([...last.followed]).toEqual([one, two]);
	remove();
	expect([...last.followed]).toEqual([two]);
	stop();
	expect([...last.followed]).toEqual([]);
	items.add(three, 'three');
	expect([...last.followed]).toEqual([]);
});

it('useClippedItems keeps its container from scrolling while it is followed', () => {
	const scrolled = { scrollTop: 0 };
	const container = document.createElement('div');
	Object.defineProperty(container, 'scrollTop', {
		set: (top: number) => void (scrolled.scrollTop = top)
	});
	const stop = useClippedItems().follow(container);
	const scroll = () => {
		scrolled.scrollTop = 48;
		container.dispatchEvent(new Event('scroll'));
		return scrolled.scrollTop;
	};
	expect(scroll()).toBe(0);
	stop();
	expect(scroll()).toBe(48);
});

it('useClippedItems has the items that are cut off by more than 5%, in the order of the page', () => {
	const items = useClippedItems<string>();
	items.follow(row);
	items.add(three, 'three');
	items.add(one, 'one');
	items.add(two, 'two');
	const { last } = Observer;
	last.tell([shown(three, 0), shown(two, 0.96), shown(one, 0.94)]);
	flushSync();
	expect(items.clipped).toEqual([
		[one, 'one'],
		[three, 'three']
	]);
	expect([one, two, three, null].map(items.has)).toEqual([true, false, true, false]);
	// With one element twice, the newest is last.
	last.tell([shown(three, 1), shown(one, 1), shown(one, 0)]);
	flushSync();
	expect(items.clipped).toEqual([[one, 'one']]);
});

it('useClippedItems forgets an item that is removed, also if it is told of it later', () => {
	const items = useClippedItems<string>();
	items.follow(row);
	const remove = items.add(one, 'one');
	Observer.last.tell([shown(one, 0)]);
	remove();
	expect(items.all.size).toBe(0);
	expect(items.clipped).toEqual([]);
	Observer.last.tell([shown(one, 0)]);
	expect(items.has(one)).toBe(false);
	expect(items.clipped).toEqual([]);
});
