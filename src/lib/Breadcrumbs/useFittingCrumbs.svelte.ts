import { BROWSER } from 'esm-env';
import { onDestroy, tick, untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { fitCrumbs, STEP, type CrumbsFit, type RowWidths } from './fitCrumbs.js';

interface FittingCrumbsSettings {
	/** Whether crumbs go in a menu. */
	readonly isOn: boolean;
	/** Whether the first crumb stays in the row, before the menu. */
	readonly withRoot: boolean;
	/** How many crumbs there are, as they are first drawn. */
	readonly firstTotal: number;
}

// The width of a small IconButton, and of the icon between crumbs, which the plain separator is close to.
const FIRST_WIDTHS: RowWidths = { plain: 16, collapsed: 16, button: 28 };

/**
 * Which of the crumbs in a list go in its menu.
 *
 * It keeps the width of each one, which stays the same while it is in the menu, as the row still has it,
 * hidden. A ResizeObserver tells of the ones that change.
 */
export function useFittingCrumbs(settings: FittingCrumbsSettings) {
	/** The items of the list in the order of the page, once they are drawn. */
	let items = $state.raw<Element[]>();
	const widths = new SvelteMap<Element, number>();
	let others = $state.raw(FIRST_WIDTHS);
	let room = $state(0);
	let isReporting = false;
	let isGone = false;
	onDestroy(() => (isGone = true));

	const countCrumbs = () => items?.length ?? settings.firstTotal;
	const fitAll = (): CrumbsFit => {
		if (!settings.isOn) return { collapsed: 0, isRootShown: false, inMenu: 0 };
		const all = items?.map((item) => widths.get(item) ?? 0) ?? Array<number>(countCrumbs()).fill(0);
		return fitCrumbs({ widths: all, others, room, withRoot: settings.withRoot });
	};
	const fitted = $derived(fitAll());
	// On the server a derived value stays as it was before the crumbs were counted.
	const fit = () => (BROWSER ? fitted : fitAll());

	const placeOf = (item: Element | null | undefined, firstPlace: number) =>
		items && item ? items.indexOf(item) : firstPlace;
	const isCollapsedAt = (place: number, { collapsed, isRootShown }: CrumbsFit = fit()) =>
		place >= 0 && place < collapsed && !(place === 0 && isRootShown);

	/**
	 * Measures what is beside the crumbs in a row that is drawn with this fit. The plain separator follows the
	 * size of the text, and the row has only one of the two at a time.
	 */
	function measureOthers(list: Element, drawn: CrumbsFit) {
		const last = items?.at(-1);
		const drawnWidth = last?.firstElementChild?.getBoundingClientRect().width;
		if (!items || !last || !drawnWidth) return;
		// The row can be drawn in another size than it has in the layout, as in a Dialog that is opening.
		const scale = (widths.get(last) ?? 0) / drawnWidth;
		const widthOf = (element: Element) => element.getBoundingClientRect().width * scale;

		const known = untrack(() => others);
		const next = { ...known };
		const item = items.slice(0, -1).find((_, place) => !isCollapsedAt(place, drawn));
		if (item) next[drawn.inMenu ? 'collapsed' : 'plain'] = widthOf(item) - (widths.get(item) ?? 0);
		if (drawn.inMenu)
			next.button = widthOf(
				list.querySelector(':scope > [data-overflow-menu]')!.firstElementChild!
			);
		const names = ['plain', 'collapsed', 'button'] as const;
		if (names.some((name) => Math.abs(next[name] - known[name]) > STEP)) others = next;
	}

	return {
		get total() {
			return countCrumbs();
		},
		/** How many crumbs are in the menu. */
		get inMenu() {
			return fit().inMenu;
		},
		/** The items whose crumbs are in the menu. */
		get collapsed() {
			return (items ?? []).filter((_, place) => isCollapsedAt(place));
		},
		get last() {
			return items?.at(-1);
		},
		/** An item's place in the list, by its element, or its first one until that is drawn. */
		placeOf,
		isCollapsed: (item: Element | null | undefined, firstPlace: number) =>
			isCollapsedAt(placeOf(item, firstPlace)),
		/**
		 * Runs this once the row is drawn as it is fitted now. That is a frame later where a ResizeObserver
		 * reported something, as another one that starts to observe before that, such as a tooltip's, makes the
		 * browser log an error. It doesn't run where the row is gone by then.
		 */
		onceDrawn: (run: () => void) => {
			const runUnlessGone = () => {
				if (!isGone) run();
			};
			if (isReporting) requestAnimationFrame(runUnlessGone);
			else void tick().then(runUnlessGone);
		},
		/** Attaches to the element around the list, whose width is the room for it. */
		follow: (container: Element) => {
			// Hands layout over from the rules of the stylesheet for what the server drew.
			container.setAttribute('data-hydrated', '');
			const list = container.querySelector(':scope > ol')!;
			let frame: number;

			const sizes = new ResizeObserver((entries) => {
				// While it isn't displayed, all of them have no width. They are reported again once it is.
				if (!container.clientWidth) return;
				const drawn = fit();
				for (const { target, contentBoxSize, borderBoxSize } of entries) {
					if (target === container) room = contentBoxSize[0].inlineSize;
					else widths.set(target.parentElement!, borderBoxSize[0].inlineSize);
				}
				isReporting = true;
				void tick().then(() => (isReporting = false));
				// Before the row is fitted, as a container that is only as wide as the row would stay narrow.
				measureOthers(list, drawn);
				// The row that changes can change the width of the container, which the browser would report as
				// a loop.
				if (fit().collapsed !== drawn.collapsed) {
					sizes.unobserve(container);
					frame = requestAnimationFrame(() => sizes.observe(container));
				}
			});
			sizes.observe(container);

			const readItems = () => {
				const next = [...list.children].filter((item) => !item.hasAttribute('data-overflow-menu'));
				for (const item of next) if (!items?.includes(item)) sizes.observe(item.firstElementChild!);
				for (const item of items ?? []) {
					if (next.includes(item)) continue;
					sizes.unobserve(item.firstElementChild!);
					widths.delete(item);
				}
				items = next;
			};
			untrack(() => {
				items = undefined;
				readItems();
			});
			const children = new MutationObserver(readItems);
			children.observe(list, { childList: true });

			$effect(() => measureOthers(list, fit()));

			/** Reads what the observer reports first, unless the page draws it in another size by now. */
			const readSizes = () => {
				const { width } = container.getBoundingClientRect();
				if (!width || Math.abs(width - (container as HTMLElement).offsetWidth) > 1) return;
				const drawn = fit();
				const style = getComputedStyle(container);
				const sides = [
					style.paddingLeft,
					style.paddingRight,
					style.borderLeftWidth,
					style.borderRightWidth
				];
				for (const item of items ?? [])
					widths.set(item, item.firstElementChild!.getBoundingClientRect().width);
				room = sides.reduce((left, side) => left - parseFloat(side), width);
				measureOthers(list, drawn);
			};
			// Once a dialog around it is open, and before others are told of the size of what it is in, which
			// changes as the row does.
			void tick().then(() => untrack(readSizes));

			return () => {
				cancelAnimationFrame(frame);
				sizes.disconnect();
				children.disconnect();
			};
		}
	};
}
