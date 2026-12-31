// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): computeFit and what it uses in
// packages/react/src/Breadcrumbs/Breadcrumbs.tsx, in github.com/primer/react.

const NARROW_WIDTH = 544;

// Browsers place each part of a line in steps, of 1/60 of a pixel at most.
export const STEP = 1 / 60;

/** The widths of what is in a row beside its crumbs. */
export interface RowWidths {
	/** What is after a crumb while all of them are shown. */
	readonly plain: number;
	/** What is after a crumb, and after the button, while some are in the menu. */
	readonly collapsed: number;
	/** The button that opens the menu. */
	readonly button: number;
}

interface Crumbs {
	/** The width of each crumb, without what is after it. */
	readonly widths: readonly number[];
	readonly others: RowWidths;
	/** The width there is for them, or 0 while it isn't known. */
	readonly room: number;
	/** Whether the first crumb stays in the row, before the menu. */
	readonly withRoot: boolean;
}

export interface CrumbsFit {
	/** How many crumbs at the start aren't in the row, but for the first where it stays there. */
	readonly collapsed: number;
	/** Whether the first crumb stays in the row, before the menu. */
	readonly isRootShown: boolean;
	/** How many crumbs are in the menu. */
	readonly inMenu: number;
}

/** Which crumbs go in the menu: the first ones, but for the last four or fewer that there is room for. */
export function fitCrumbs({ widths, others, room, withRoot }: Crumbs): CrumbsFit {
	const total = widths.length;
	const isNarrow = room > 0 && room < NARROW_WIDTH;
	const mostShown = withRoot ? 3 : isNarrow && total > 2 ? 1 : 4;
	const inMenu = (collapsed: number) => Math.max(0, collapsed - (withRoot ? 1 : 0));

	const sum = (list: readonly number[], separator: number) =>
		list.reduce((width, crumb) => width + crumb + separator, 0);
	// The last crumb shown has no separator after it. The menu has one, which stands in for it.
	const widthOf = (collapsed: number) =>
		inMenu(collapsed)
			? sum(withRoot ? widths.slice(0, 1) : [], others.collapsed) +
				others.button +
				sum(widths.slice(collapsed), others.collapsed)
			: sum(widths, others.plain) - others.plain;
	const fits = (collapsed: number) => !room || widthOf(collapsed) <= room + STEP * total;

	let collapsed = Math.max(0, total - mostShown);
	while (collapsed < total - 1 && !fits(collapsed)) collapsed += 1;

	const isRootShown = withRoot && (collapsed === 0 || collapsed < total - 1 || fits(collapsed));
	return { collapsed, isRootShown, inMenu: isRootShown ? inMenu(collapsed) : collapsed };
}
