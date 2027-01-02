// @primer/react 38.50.0's type tests of Autocomplete (packages/react/src/Autocomplete/Autocomplete.types.test.tsx),
// and what the port's types say beyond them, as calls that svelte-check checks the way it checks one drawn in
// markup.
import type { ComponentInternals, Snippet } from 'svelte';
import { expectTypeOf } from 'vitest';
import { Autocomplete } from './index.js';
import type {
	AutocompleteInputProps,
	AutocompleteMenuItem,
	AutocompleteMenuProps,
	AutocompleteNewItem,
	AutocompleteOverlayProps
} from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const field: HTMLInputElement | null | undefined;

type Label = AutocompleteMenuItem & { color: string };
declare const labels: Label[];
declare const label: Snippet<[item: Label]>;
declare const other: Snippet<[item: { id: string; text: string; size: 'huge' }]>;

const menu = { 'aria-labelledby': 'name', items: labels };

export function shouldAcceptCallWithNoProps() {
	return [
		Autocomplete(internal, {}),
		Autocomplete.Input(internal, {}),
		Autocomplete.Overlay(internal, {})
	];
}

export function shouldTakeTheIdOfItsInputOnly() {
	return [
		Autocomplete(internal, { id: 'name', children: words }),
		// @ts-expect-error what else there is goes on its parts
		Autocomplete(internal, { class: 'mine' })
	];
}

export function shouldTakeWhatATextInputDoes() {
	const props: AutocompleteInputProps[] = [
		{ value: 'one', block: true, size: 'large', readonly: true, leadingVisual: words },
		// @ts-expect-error a list isn't a text
		{ value: ['one'] }
	];
	return props;
}

export function shouldTakeWhatAnOverlayDoes() {
	const props: AutocompleteOverlayProps[] = [
		{ width: 'large', maxHeight: 'small', menuAnchorRef: field, children: words },
		// @ts-expect-error the sizes are an Overlay's
		{ width: 'huge' },
		// @ts-expect-error the focus goes back to the input
		{ returnFocusRef: field }
	];
	return props;
}

export function shouldHaveANameAndItems() {
	return [
		Autocomplete.Menu(internal, menu),
		// @ts-expect-error it has a name
		Autocomplete.Menu(internal, { items: labels }),
		// @ts-expect-error it has items
		Autocomplete.Menu(internal, { 'aria-labelledby': 'name' }),
		// @ts-expect-error an item has a text
		Autocomplete.Menu(internal, { 'aria-labelledby': 'name', items: [{ id: 'one' }] }),
		// @ts-expect-error one can choose one or several
		Autocomplete.Menu(internal, { ...menu, selectionVariant: 'none' })
	];
}

export function shouldGiveItsSnippetsAndFunctionsTheAppsItems() {
	return [
		Autocomplete.Menu(internal, {
			...menu,
			children: label,
			leadingVisual: label,
			trailingVisual: label,
			description: label,
			filterFn: ({ color }: Label) => color === 'red',
			onSelectedChange: (chosen: Label[]) => chosen.map(({ color }) => color)
		}),
		// @ts-expect-error an item has no such size
		Autocomplete.Menu(internal, { ...menu, children: other })
	];
}

export function shouldSayNothingWithFalseOrNull() {
	const props: Partial<AutocompleteMenuProps>[] = [
		{ emptyStateText: 'None' },
		{ emptyStateText: words },
		{ emptyStateText: false },
		{ emptyStateText: null },
		// @ts-expect-error `true` says nothing either
		{ emptyStateText: true }
	];
	return props;
}

export function shouldAddAnItem() {
	const items: AutocompleteNewItem[] = [
		{ id: 'new', text: 'Add it', handleAddItem: ({ id, text }) => void [id, text] },
		// @ts-expect-error something adds it
		{ id: 'new', text: 'Add it' }
	];
	return items;
}

export function shouldBindTheElementItDraws() {
	expectTypeOf<AutocompleteInputProps['ref']>().toEqualTypeOf<
		HTMLInputElement | null | undefined
	>();
	expectTypeOf<AutocompleteOverlayProps['ref']>().toExtend<HTMLElement | null | undefined>();
}
