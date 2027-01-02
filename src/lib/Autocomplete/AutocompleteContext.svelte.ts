// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/Autocomplete/AutocompleteContext.tsx and the state in Autocomplete.tsx, in
// github.com/primer/react.
//
// It departs from Primer in that the input, the overlay and the menu each tell it what they know, where
// Primer's copy it into a state with effects. It calls onOpenChange as the menu opens or closes. Primer's
// calls it as the page loads too, and again with each item that is chosen.
import { createContext } from 'svelte';
import { invariant } from '../internal/utils/invariant.js';

/** What the input tells the rest. */
export interface AutocompleteField {
	/** What was typed, without what completes it. */
	readonly text: string;
	/** Puts a text in the input, with the caret after it. */
	take: (text: string) => void;
}

/** What the items tell the rest, while they are shown. */
export interface AutocompleteList {
	/** The text of the item the keys are at, unless it is chosen already. */
	readonly candidate: string | undefined;
	/** Chooses the item the keys are at. Returns whether there is one. */
	press: (event: KeyboardEvent) => boolean;
}

export class AutocompleteState {
	readonly #ids: { readonly given: string | undefined; readonly own: string };
	#isOpen = $state(false);

	/** The input that is drawn. */
	input = $state.raw<HTMLInputElement | null>();
	/** The overlay that is drawn. */
	overlay = $state.raw<HTMLElement | null>();
	/** The items that are drawn. */
	list = $state.raw<AutocompleteList>();
	/** Whether it was the arrow keys that went to the item the keys are at, not the mouse or what was typed. */
	isMenuDirectlyActivated = $state(false);
	/** Whether the menu has a listbox to refer to, and not only something else it says. */
	hasListbox = $state(false);

	field: AutocompleteField | undefined;
	onOpenChange: ((open: boolean) => void) | undefined;

	constructor(ids: { readonly given: string | undefined; readonly own: string }) {
		this.#ids = ids;
	}

	get givenId() {
		return this.#ids.given;
	}

	get id() {
		return this.#ids.given ?? this.#ids.own;
	}

	/** The id of what opens, whatever is in it. */
	get menuId() {
		return `${this.id}-menu`;
	}

	get listboxId() {
		return `${this.id}-listbox`;
	}

	get isOpen() {
		return this.#isOpen;
	}

	set isOpen(isOpen) {
		if (isOpen === this.#isOpen) return;
		this.#isOpen = isOpen;
		this.onOpenChange?.(isOpen);
	}
}

const [getAutocomplete, setAutocompleteContext, hasAutocomplete] =
	createContext<AutocompleteState>();
export { setAutocompleteContext };

/** The Autocomplete that this part of one is in. */
export function autocompleteOf(part: string): AutocompleteState {
	invariant(hasAutocomplete(), `${part} goes in an Autocomplete.`);
	return getAutocomplete();
}
