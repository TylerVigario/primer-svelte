<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Autocomplete/AutocompleteMenu.tsx and AutocompleteMenu.module.css, in
	github.com/primer/react.
-->
<!--
	@component
	What an Autocomplete.Menu shows while it is open.
-->
<script lang="ts" generics="Item extends AutocompleteMenuItem">
	import { scrollIntoView } from '@primer/behaviors';
	import { ActionList } from '../ActionList/index.js';
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { startFocusZone } from '../internal/utils/focusZone.js';
	import { announceFromElement } from '../internal/utils/liveRegion.js';
	import { PlusIcon } from '../octicons/index.js';
	import Spinner from '../Spinner/Spinner.svelte';
	import { autocompleteOf } from './AutocompleteContext.svelte.js';
	import type { AutocompleteMenuItem, AutocompleteMenuProps } from './types.js';

	let {
		'aria-labelledby': labelledBy,
		items,
		selectedItemIds = $bindable([]),
		onSelectedChange,
		selectionVariant,
		children,
		leadingVisual,
		trailingVisual,
		description,
		addNewItem,
		filterFn,
		sortOnCloseFn,
		emptyStateText = 'No selectable options',
		loading,
		customScrollContainerRef
	}: Omit<AutocompleteMenuProps<Item>, 'onOpenChange'> = $props();

	const autocomplete = autocompleteOf('Autocomplete.Menu');
	const isMultiple = $derived(selectionVariant === 'multiple');
	const text = $derived(autocomplete.field?.text ?? '');

	const isChosen = (id: string) => selectedItemIds.includes(id);
	const chosenFirst = (a: string, b: string) => Number(isChosen(b)) - Number(isChosen(a));

	// The ids of the items, in the order they have for as long as the menu is open. Those that come later are
	// after the others.
	let order: string[] = [];
	const sorted = $derived.by(() => {
		const placed = new Set(order);
		const added = items.map(({ id }) => id).filter((id) => !placed.has(id));
		order = [...order, ...added.sort(sortOnCloseFn ?? chosenFirst)];
		return order;
	});

	const isFound = (item: Item) => item.text.toLowerCase().startsWith(text.toLowerCase());
	const found = $derived(
		new Map(
			items
				.filter((item, index) => (filterFn ?? isFound)(item, index))
				.map((item) => [item.id, item])
		)
	);
	const shown = $derived(sorted.flatMap((id) => found.get(id) ?? []));
	const hasItems = $derived(!loading && (shown.length > 0 || Boolean(addNewItem)));

	$effect.pre(() => {
		autocomplete.hasListbox = hasItems;
		return () => (autocomplete.hasListbox = false);
	});

	let container = $state.raw<HTMLElement>();
	let activeId = $state<string>();
	let activeElement: HTMLElement | undefined;

	$effect(() => {
		const { input } = autocomplete;
		if (!container || !input) return;
		const end = startFocusZone(container, {
			focusOutBehavior: 'wrap',
			activeDescendantControl: input,
			onActiveDescendantChanged(current, _previous, isDirect) {
				activeElement = current;
				activeId = current?.dataset.id;
				if (!current) return;
				autocomplete.isMenuDirectlyActivated = isDirect;
				const scroller = customScrollContainerRef ?? autocomplete.overlay;
				if (isDirect && scroller)
					scrollIntoView(current, scroller, { startMargin: 0, endMargin: 8 });
			}
		});
		return end;
	});

	$effect.pre(() => {
		const list = {
			get candidate() {
				const item = shown.find(({ id }) => id === activeId);
				return item && !isChosen(item.id) ? item.text : undefined;
			},
			press(event: KeyboardEvent) {
				if (!activeElement) return false;
				activeElement.dispatchEvent(new KeyboardEvent(event.type, event));
				return true;
			}
		};
		autocomplete.list = list;
		return () => {
			if (autocomplete.list === list) autocomplete.list = undefined;
		};
	});

	function choose(item: Item) {
		const isTakenBack = isChosen(item.id);
		const others = isMultiple ? selectedItemIds.filter((id) => id !== item.id) : [];
		selectedItemIds = isTakenBack ? others : [...others, item.id];
		autocomplete.field?.take(isMultiple || isTakenBack ? '' : item.text);
		onSelectedChange?.(selectedItemIds.flatMap((id) => items.find((one) => one.id === id) ?? []));
		if (!isMultiple) autocomplete.isOpen = false;
	}

	function add() {
		if (!addNewItem) return;
		const { handleAddItem, ...item } = addNewItem;
		if (isMultiple) autocomplete.field?.take('');
		handleAddItem(item);
		if (!isMultiple) autocomplete.isOpen = false;
	}

	// In an Autocomplete.Overlay, it is that which closes.
	useOnEscapePress(
		() => !autocomplete.overlay,
		(event) => {
			autocomplete.isOpen = false;
			event.preventDefault();
		}
	);

	let emptyState = $state.raw<HTMLElement>();
	$effect(() => {
		if (!emptyState) return;
		// Said again for what is typed next, once the typing stops.
		void text;
		const said = announceFromElement(emptyState, { politeness: 'polite', delayMs: 250 });
		return () => said.cancel();
	});
</script>

{#snippet plus()}<ActionList.LeadingVisual><PlusIcon /></ActionList.LeadingVisual>{/snippet}

{#snippet option(item: Item)}
	<!-- Each is given only where the app has one, as the item has room for what it is given. -->
	{#snippet before()}
		<ActionList.LeadingVisual>{@render leadingVisual?.(item)}</ActionList.LeadingVisual>
	{/snippet}
	{#snippet after()}
		<ActionList.TrailingVisual>{@render trailingVisual?.(item)}</ActionList.TrailingVisual>
	{/snippet}
	{#snippet about()}{@render description?.(item)}{/snippet}
	<ActionList.Item
		role="option"
		data-id={item.id}
		active={activeId === item.id}
		selected={isChosen(item.id)}
		disabled={item.disabled}
		inactiveText={item.inactiveText}
		loading={item.loading}
		size={item.size}
		variant={item.variant}
		onSelect={() => choose(item)}
		leadingVisual={leadingVisual && before}
		trailingVisual={trailingVisual && after}
		description={description && about}
	>
		{#if children}{@render children(item)}{:else}{item.text}{/if}
	</ActionList.Item>
{/snippet}

{#if loading}
	<div class="SpinnerWrapper"><Spinner /></div>
{:else}
	<div bind:this={container}>
		{#if hasItems}
			<ActionList
				data-component="Autocomplete.Menu"
				{selectionVariant}
				role="listbox"
				id={autocomplete.listboxId}
				aria-labelledby={labelledBy}
			>
				{#each shown as item (item.id)}{@render option(item)}{/each}
				{#if addNewItem}
					<ActionList.Item
						role="option"
						data-id={addNewItem.id}
						active={activeId === addNewItem.id}
						selected={isChosen(addNewItem.id)}
						disabled={addNewItem.disabled}
						inactiveText={addNewItem.inactiveText}
						loading={addNewItem.loading}
						size={addNewItem.size}
						variant={addNewItem.variant}
						onSelect={add}
						leadingVisual={plus}
					>
						{addNewItem.text}
					</ActionList.Item>
				{/if}
			</ActionList>
		{:else if emptyStateText}
			<div class="EmptyStateWrapper" bind:this={emptyState}>
				{#if typeof emptyStateText === 'string'}{emptyStateText}{:else}{@render emptyStateText()}{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.SpinnerWrapper {
		display: flex;
		justify-content: center;
		padding: var(--base-size-16);
	}

	.EmptyStateWrapper {
		padding: var(--base-size-16);
	}
</style>
