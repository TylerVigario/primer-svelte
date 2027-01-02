<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Autocomplete/Autocomplete.tsx, in github.com/primer/react.

	It leaves out `Autocomplete.Context`, a context of React's.

	It departs from Primer in what each of its parts says, and in a FormControl, whose `disabled`,
	`required`, caption and validation the field has. Primer's has only its label (9686).
-->
<!--
	@component
	A field that completes what is typed in it, and lists what there is to choose from.

	```svelte
	<FormControl>
		{#snippet label()}<FormControl.Label id="fruit-label">Fruit</FormControl.Label>{/snippet}
		<Autocomplete>
			<Autocomplete.Input bind:value={fruit} />
			<Autocomplete.Overlay>
				<Autocomplete.Menu {items} bind:selectedItemIds aria-labelledby="fruit-label" />
			</Autocomplete.Overlay>
		</Autocomplete>
	</FormControl>
	```
-->
<script lang="ts">
	import { AutocompleteState, setAutocompleteContext } from './AutocompleteContext.svelte.js';
	import type { AutocompleteProps } from './types.js';

	let { id, children }: AutocompleteProps = $props();

	const uid = $props.id();
	setAutocompleteContext(
		new AutocompleteState({
			get given() {
				return id;
			},
			own: uid
		})
	);
</script>

{@render children?.()}
