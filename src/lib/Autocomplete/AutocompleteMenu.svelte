<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Autocomplete/AutocompleteMenu.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- the app draws an item with snippets that are given the item, where Primer's has what draws it in the
	  item. What else an item has is the app's, and doesn't become attributes of its element (9679).
	- `selectedItemIds` can be bound.

	It also departs where Primer's:
	- has both the old and the new item chosen after a second choice with a single one, and throws once
	  the app says so (9666).
	- throws as the chosen item is taken back without an `onSelectedChange` (9667).
	- doesn't show which item is chosen with a single choice (9681).
	- has the chosen items first, and the order of `sortOnCloseFn`, only without an Autocomplete.Overlay
	  (9677).
	- tells `onSelectedChange` of `undefined` for an id that no item has (9678).
	- stays open after a new item is added with a single choice (9682).
	- says that there is nothing to choose from as the page loads, and while the items load (9683).
	- calls `onOpenChange` as the page loads and with each choice, too (9684).
	- stays open with Escape, without an Autocomplete.Overlay (9685).
	- has the items' ids for those of their elements, so that two with the same items on a page go to each
	  other's (9680).
-->
<!--
	@component
	What there is to choose from in an Autocomplete.

	```svelte
	<Autocomplete.Menu items={labels} bind:selectedItemIds selectionVariant="multiple" aria-labelledby="name">
		{#snippet leadingVisual(label)}<Dot color={label.color} />{/snippet}
	</Autocomplete.Menu>
	```
-->
<script lang="ts" generics="Item extends AutocompleteMenuItem">
	import { on } from 'svelte/events';
	import { invariant } from '../internal/utils/invariant.js';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { autocompleteOf } from './AutocompleteContext.svelte.js';
	import AutocompleteOptions from './AutocompleteOptions.svelte';
	import type { AutocompleteMenuItem, AutocompleteMenuProps } from './types.js';

	let {
		selectedItemIds = $bindable([]),
		selectionVariant = 'single',
		onOpenChange,
		...rest
	}: AutocompleteMenuProps<Item> = $props();

	const autocomplete = autocompleteOf('Autocomplete.Menu');

	$effect.pre(() => {
		invariant(
			selectionVariant !== 'single' || selectedItemIds.length <= 1,
			'Autocomplete: selectionVariant "single" cannot be used with multiple selected items'
		);
	});

	$effect.pre(() => {
		const tell = (open: boolean) => onOpenChange?.(open);
		autocomplete.onOpenChange = tell;
		return () => {
			if (autocomplete.onOpenChange === tell) autocomplete.onOpenChange = undefined;
		};
	});

	// A press on the menu leaves the focus in the input, which has the keys.
	const keepFocus = (menu: HTMLElement) => on(menu, 'mousedown', (event) => event.preventDefault());
</script>

<VisuallyHidden
	id={autocomplete.menuId}
	isVisible={autocomplete.isOpen}
	hidden={!autocomplete.isOpen}
	{@attach keepFocus}
>
	{#if autocomplete.isOpen}
		<AutocompleteOptions {...rest} {selectionVariant} bind:selectedItemIds />
	{/if}
</VisuallyHidden>
