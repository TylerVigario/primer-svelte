<!--
	Test page: an Autocomplete with its label, in a form with another field and a button after it.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import type { AutocompleteCase } from '../../testing/AutocompleteMarkup.js';
	import { ActionList } from '../ActionList/index.js';
	import { Autocomplete } from './index.js';

	let {
		id = 'word',
		items,
		input,
		overlay,
		menu,
		parts = [],
		isAlone = false,
		isWithoutMenu = false,
		text = $bindable(),
		ids = $bindable([]),
		ref = $bindable(),
		onsubmit
	}: AutocompleteCase & {
		/** Whether there is only the input. */
		isWithoutMenu?: boolean;
		/** What was typed, as the app has it. */
		text?: string | number | null;
		/** What is chosen, as the app has it. */
		ids?: readonly string[];
		/** The overlay, as the app has it. */
		ref?: HTMLElement | null;
		onsubmit?: (sent: string) => void;
	} = $props();

	// Their own types go, as a case may be of any props.
	type Any<Bound extends string> = Component<Record<string, unknown>, object, Bound>;
	const Input = Autocomplete.Input as unknown as Any<'value'>;
	const Overlay = Autocomplete.Overlay as unknown as Any<'ref'>;
	const Menu = Autocomplete.Menu as unknown as Any<'selectedItemIds'>;
	type Given = (typeof items)[number];
	const has = (part: (typeof parts)[number]) => parts.includes(part);
</script>

{#snippet before(item: Given)}<b>{item.text.slice(0, 1)}</b>{/snippet}
{#snippet after(item: Given)}<i>{item.note}</i>{/snippet}
{#snippet about(item: Given)}
	<ActionList.Description>{item.note}</ActionList.Description>
{/snippet}
{#snippet content(item: Given)}<u>{item.text}!</u>{/snippet}

{#snippet listed()}
	<Menu
		{items}
		aria-labelledby="{id}-label"
		{...menu}
		bind:selectedItemIds={ids}
		leadingVisual={has('leadingVisual') ? before : undefined}
		trailingVisual={has('trailingVisual') ? after : undefined}
		description={has('description') ? about : undefined}
		children={has('children') ? content : undefined}
	/>
{/snippet}

<form
	onsubmit={(event) => {
		event.preventDefault();
		onsubmit?.(new FormData(event.currentTarget).get(id) as string);
	}}
>
	<label for={id} id="{id}-label">Word</label>
	<Autocomplete {id}>
		<Input name={id} {...input} bind:value={text} />
		{#if isWithoutMenu}{:else if isAlone}{@render listed()}{:else}<Overlay {...overlay} bind:ref>
				{@render listed()}
			</Overlay>{/if}
	</Autocomplete>
	<input aria-label="Next" />
	<button>Send</button>
	<button type="reset">Reset</button>
</form>
