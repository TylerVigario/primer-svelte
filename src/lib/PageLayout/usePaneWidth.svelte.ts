// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/PageLayout/usePaneWidth.ts, and what a drag does with it in Pane and
// SidebarDivider in PageLayout.tsx, in github.com/primer/react.
//
// The width is state that a drag changes and the pane's style reads, and the stylesheet keeps it between
// its bounds. Primer writes to the element itself while it is dragged, to spare React from drawing at
// each step, has its state catch up, and hands its stylesheet a new maximum as the viewport changes.
//
// It departs from Primer in that:
// - `currentWidth` can be bound, which hands the app the new width without an `onResizeEnd`.
// - the width is held between its bounds as it is drawn, and not where it is kept. It is as wide again
//   once a viewport that had no room for it has. Primer's stays as narrow as the viewport made it.
//   What the handle says of a stored width that is over the maximum is within it, too.
// - a stored width is applied when what a server drew is hydrated. Primer's keeps the default one, as
//   React leaves a style that differs as it is.
// - a drag widens it in the direction its handle is from it, as it is drawn, so in right-to-left text
//   and with a responsive `position` too. Primer's takes any responsive position for the end, and the
//   start for the left.
// - it saves, or tells of, a width that was dragged to. Primer's does so for each click on the handle.
// - a sidebar's maximum is what its stylesheet says, 256 pixels less than the viewport. Primer's
//   script takes the pane's instead, 511 or 959 pixels less.
import { BROWSER } from 'esm-env';
import { untrack } from 'svelte';
import { innerWidth } from 'svelte/reactivity/window';
import type { CustomWidthOptions, PaneWidth, PaneWidthValue } from './types.js';

/** Pixels, for each named size. */
export const defaultPaneWidth: Record<PaneWidth, number> = { small: 256, medium: 296, large: 320 };

/** The `minWidth` of a pane and a sidebar, as in their stylesheets. */
export const defaultMinWidth = 256;

/** What a viewport leaves of its width for the rest of the page, as in PageLayout's stylesheet. */
export const besidePane = (viewportWidth: number) => (viewportWidth >= 1280 ? 959 : 511);
export const besideSidebar = () => 256;

/** What the handle says is the maximum on the server, which doesn't know the viewport. */
const serverMaxWidth = 600;

interface Options {
	readonly width: PaneWidthValue;
	readonly minWidth: number;
	readonly resizable: boolean;
	readonly widthStorageKey: string | undefined;
	readonly onResizeEnd: ((width: number) => void) | undefined;
	currentWidth: number | undefined;
}

function readWidth(key: string) {
	try {
		const width = Math.round(Number(localStorage.getItem(key)));
		return width > 0 && Number.isFinite(width) ? width : undefined;
	} catch {
		// There may be no storage, as in a sandboxed frame.
		return undefined;
	}
}

function storeWidth(key: string, width: number) {
	try {
		localStorage.setItem(key, String(width));
	} catch {
		// It may be full, or refused.
	}
}

/**
 * The width of a pane its user can resize: where it starts, between what bounds, and where it is kept.
 * `beside` is what a viewport leaves for the rest of the page. A custom maximum holds in any viewport,
 * or only where there is room for it, with `constrainToViewport`.
 */
export function usePaneWidth(
	options: Options,
	beside: (viewportWidth: number) => number,
	constrainToViewport = false
) {
	const custom: CustomWidthOptions | undefined = $derived(
		typeof options.width === 'object' ? options.width : undefined
	);
	const min = $derived(custom ? parseInt(custom.min, 10) : options.minWidth);
	const defaultWidth = $derived(
		typeof options.width === 'object'
			? parseInt(options.width.default, 10)
			: defaultPaneWidth[options.width]
	);
	const max = $derived.by(() => {
		const customMax = custom && parseInt(custom.max, 10);
		if (customMax !== undefined && !constrainToViewport) return customMax;
		const viewportWidth = innerWidth.current;
		if (viewportWidth === undefined) return undefined;
		return Math.min(customMax ?? Infinity, Math.max(min, viewportWidth - beside(viewportWidth)));
	});

	// The width the app or the user chose, which the viewport may have no room for.
	let chosen = $state(untrack(initialWidth));
	const current = $derived(max === undefined ? chosen : Math.max(min, Math.min(max, chosen)));

	// Whether the app holds the width, having given one, and the last it gave or was handed.
	let isHeld = false;
	let known: number | undefined;

	function initialWidth() {
		const { currentWidth, onResizeEnd, resizable, widthStorageKey } = options;
		if (currentWidth !== undefined) return currentWidth;
		const isStored = BROWSER && resizable && onResizeEnd === undefined;
		return (isStored && widthStorageKey && readWidth(widthStorageKey)) || defaultWidth;
	}

	$effect.pre(() => {
		const width = options.currentWidth;
		if (width === known) return;
		known = width;
		// Svelte forgets the width an unbound prop was handed once the app draws it with other props.
		if (width === undefined && !isHeld) return;
		isHeld = width !== undefined;
		chosen = width ?? untrack(() => defaultWidth);
	});

	let previousDefault = untrack(() => defaultWidth);
	$effect.pre(() => {
		if (defaultWidth === previousDefault) return;
		previousDefault = defaultWidth;
		if (isHeld) return;
		known = options.currentWidth = undefined;
		chosen = defaultWidth;
	});

	// A drag: where it started, how wide the pane was, and which way it widens.
	let startX = 0;
	let startWidth = 0;
	let direction = 1;
	let hasMoved = false;

	function change(width: number) {
		const next = Math.max(min, Math.min(max ?? Infinity, width));
		if (Math.round(next) === Math.round(current)) return;
		chosen = next;
		hasMoved = true;
	}

	function save() {
		hasMoved = false;
		const width = Math.round(chosen);
		const { onResizeEnd, resizable, widthStorageKey } = options;
		options.currentWidth = width;
		// A binding can refuse the width, or have another one instead.
		known = options.currentWidth;
		chosen = known ?? width;
		if (onResizeEnd) {
			try {
				onResizeEnd(width);
			} catch {
				// As in Primer, the pane has its width whatever the app does with it.
			}
		} else if (!isHeld && resizable && widthStorageKey) {
			storeWidth(widthStorageKey, width);
		}
	}

	return {
		/** The width as it is drawn, in whole pixels. */
		get current() {
			return Math.round(current);
		},
		get min() {
			return min;
		},
		get max() {
			return max ?? (custom ? parseInt(custom.max, 10) : serverMaxWidth);
		},
		/** The custom properties the pane's stylesheet reads, where they aren't what it has already. */
		get style() {
			const { minWidth, resizable } = options;
			const properties = [
				custom && `--pane-width-custom:${custom.default}`,
				resizable && custom && `--pane-min-width:${custom.min};--pane-max-width:${custom.max}`,
				resizable && !custom && minWidth !== defaultMinWidth && `--pane-min-width:${minWidth}px`,
				resizable && chosen !== defaultWidth && `--pane-width:${chosen}px`
			];
			return properties.filter(Boolean).join(';') || undefined;
		},
		/** Starts a drag of `handle`, which is beside `pane`. */
		start: (clientX: number, pane: Element, handle: Element) => {
			const box = pane.getBoundingClientRect();
			startX = clientX;
			startWidth = box.width;
			direction = handle.getBoundingClientRect().left > box.left ? 1 : -1;
		},
		dragTo: (clientX: number) => {
			change(startWidth + direction * (clientX - startX));
		},
		widenBy: (pixels: number) => {
			change(current + pixels);
		},
		end: () => {
			if (hasMoved) save();
		},
		/** Goes back to the width it starts at by default. */
		reset: () => {
			if (chosen === defaultWidth) return;
			chosen = defaultWidth;
			save();
		}
	};
}
