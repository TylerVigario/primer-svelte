import AutocompleteRoot from './Autocomplete.svelte';
import AutocompleteInput from './AutocompleteInput.svelte';
import AutocompleteMenu from './AutocompleteMenu.svelte';
import AutocompleteOverlay from './AutocompleteOverlay.svelte';

/** Primer's Autocomplete, with its parts as `Autocomplete.Input` and so on, as Primer exports it. */
export const Autocomplete: typeof AutocompleteRoot & {
	/** The field. */
	Input: typeof AutocompleteInput;
	/** What opens beside the field, for the menu. */
	Overlay: typeof AutocompleteOverlay;
	/** What there is to choose from. */
	Menu: typeof AutocompleteMenu;
} = Object.assign(AutocompleteRoot, {
	Input: AutocompleteInput,
	Overlay: AutocompleteOverlay,
	Menu: AutocompleteMenu
});
