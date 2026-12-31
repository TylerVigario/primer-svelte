// What a SegmentedControl and the parts inside it tell each other. Primer's reads its children itself instead,
// which a Svelte component can't.
import { createContext, type Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import { invariant } from '../internal/utils/invariant.js';

/** What a segment is, for the control and its menu. */
export interface Segment {
	readonly kind: 'segment';
	readonly value: string | undefined;
	readonly selected: boolean | undefined;
	readonly defaultSelected: boolean | undefined;
	readonly isDisabled: boolean;
	readonly label: Snippet | undefined;
	readonly visual: Snippet | undefined;
	readonly count: number | string | undefined;
	/** Selects it and calls its own handler, as a click on it does. */
	choose: (event: MouseEvent | KeyboardEvent) => void;
}

export interface Divider {
	readonly kind: 'divider';
	readonly class: ClassValue | undefined;
	readonly style: string | null | undefined;
}

export type SegmentedControlPart = Segment | Divider;

export interface SegmentedControlParts {
	/** Whether a segment is the selected one, by its first place until it is on the page. */
	isSelected: (segment: Segment, firstPlace: number) => boolean;
	select: (segment: Segment) => void;
	/** Adds a part by its list item, until what it returns is called. */
	add: (item: Element, part: SegmentedControlPart) => () => void;
}

interface SegmentedControlContext {
	readonly parts: SegmentedControlParts;
	/** Gives a part its place among the others, as they are first drawn, or -1 for one that comes later. */
	claimPlace: (part: SegmentedControlPart) => number;
}

const [get, set, has] = createContext<SegmentedControlContext>();

/** The SegmentedControl a part is in. */
export function getSegmentedControlContext(part: string) {
	invariant(has(), `${part} goes in a SegmentedControl.`);
	return get();
}

/** Tells the parts inside this component which SegmentedControl they are in. */
export const setSegmentedControlContext = set;

const [getMenu, setMenu, hasMenu] = createContext<true>();

/** Tells the SegmentedControl.Action inside this component that it is in the menu. */
export const setInMenu = () => setMenu(true);

/** Whether a SegmentedControl.Action is in the menu, and not beside the segments. */
export const isInMenu = () => hasMenu() && getMenu();
