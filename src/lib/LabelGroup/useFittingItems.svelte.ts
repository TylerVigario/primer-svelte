import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

interface FittingItemsSettings {
	/** How many items to show at most. */
	readonly limit: number;
	/** How many items there are, as they are first drawn. */
	readonly firstTotal: number;
	/** Whether a child of the container is one of its items. */
	isItem: (child: Element) => boolean;
	/** What is drawn after the items shown, with how many are hidden in it, while it is. */
	readonly counter: Element | null | undefined;
}

// Browsers place each part of a line in steps, of 1/60 of a pixel at most.
const STEP = 1 / 60;

/**
 * How many of a container's items fit on its one line, with the counter after them that says how many
 * don't.
 *
 * It adds up widths, which are the same in right-to-left text. They come from a ResizeObserver, which
 * has them without laying out the page again. Only the counter is measured as it is drawn, once for
 * each number in it.
 */
export function useFittingItems(settings: FittingItemsSettings) {
	// All of these are known once the container is drawn, and before it is seen.
	let items = $state.raw<Element[]>();
	const widths = new SvelteMap<Element, number>();
	const counterWidths = new SvelteMap<number, number>();
	let room = $state(0);
	let gap = $state(0);

	const fitting = $derived.by(() => {
		if (!items) return { shown: 0, width: 0 };

		const widthOf = (shown: number) => {
			const drawn = items!.slice(0, shown).map((item) => widths.get(item) ?? 0);
			if (shown < items!.length) drawn.push(counterWidths.get(items!.length - shown) ?? 0);
			return drawn.reduce((sum, width) => sum + width + gap, -gap);
		};

		let shown = Math.min(settings.limit, items.length);
		const fits = () => widthOf(shown) <= room + (shown + 1) * STEP;
		// Without any room, the container isn't displayed, or hasn't been measured yet.
		while (room && shown > 0 && !fits()) shown -= 1;
		return { shown, width: widthOf(shown) };
	});

	const hiddenCount = $derived(items && items.length - fitting.shown);

	$effect(() => {
		const { counter } = settings;
		if (!counter || !hiddenCount || counterWidths.has(hiddenCount)) return;
		counterWidths.set(hiddenCount, parseFloat(getComputedStyle(counter).width) || 0);
	});

	return {
		get total() {
			return items?.length ?? settings.firstTotal;
		},
		get hiddenCount() {
			return hiddenCount ?? Math.max(0, settings.firstTotal - settings.limit);
		},
		/** The first of the items that are hidden. */
		get firstHidden() {
			return items?.[fitting.shown];
		},
		/** The width of the items shown and the counter. */
		get width() {
			return fitting.width;
		},
		isHidden(item: Element | null | undefined, firstPlace: number) {
			if (!items || !item) return firstPlace >= settings.limit;
			return items.indexOf(item) >= fitting.shown;
		},
		/** Attaches to the container. */
		follow: (container: Element) => {
			let frame: number;
			const sizes = new ResizeObserver((entries) => {
				const before = hiddenCount;
				for (const { target, contentBoxSize, borderBoxSize } of entries) {
					if (target === container) {
						room = contentBoxSize[0].inlineSize;
						continue;
					}
					const [{ inlineSize }] = borderBoxSize;
					// They can be in another font now, which the counter then has too.
					counterWidths.clear();
					widths.set(target, inlineSize);
				}
				gap = parseFloat(getComputedStyle(container).columnGap) || 0;

				// The counter that comes or goes can change the width of the container, which the
				// browser would report as a loop.
				if (hiddenCount !== before) {
					sizes.unobserve(container);
					frame = requestAnimationFrame(() => sizes.observe(container));
				}
			});
			sizes.observe(container);

			const readItems = () => {
				const next = [...container.children].filter(settings.isItem);
				for (const item of next) sizes.observe(item);
				for (const item of widths.keys()) {
					if (next.includes(item)) continue;
					sizes.unobserve(item);
					widths.delete(item);
				}
				items = next;
			};
			untrack(readItems);
			const children = new MutationObserver(readItems);
			children.observe(container, { childList: true });

			return () => {
				cancelAnimationFrame(frame);
				sizes.disconnect();
				children.disconnect();
			};
		}
	};
}
