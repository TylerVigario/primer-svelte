// What a LabelGroup and the items inside it tell each other. Primer's LabelGroup wraps its children
// itself instead, which a Svelte component can't.
import { createContext } from 'svelte';
import { invariant } from '../internal/utils/invariant.js';

export interface LabelGroupContext {
	/** The element an item draws around its label, if any. */
	readonly wrapper: 'li' | 'span' | undefined;
	/** Whether the group hides the labels it has no room for. */
	readonly truncates: boolean;
	/** Gives an item its place among the others, as they are first drawn. */
	claimPlace: () => number;
	/** Whether the group hides an item, by its element, or by its first place until that is drawn. */
	isHidden: (item: Element | null | undefined, place: number) => boolean;
}

const [get, set, has] = createContext<LabelGroupContext>();

/** The LabelGroup an item is in. */
export function getLabelGroupContext() {
	invariant(has(), 'LabelGroup.Item goes in a LabelGroup.');
	return get();
}

/** Tells the items inside this component which LabelGroup they are in. */
export const setLabelGroupContext = set;
