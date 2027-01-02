<!--
	Test page: an Autocomplete in a FormControl with a caption and a validation.
-->
<script lang="ts">
	import { items } from '../../testing/AutocompleteMarkup.js';
	import { FormControl } from '../FormControl/index.js';
	import { Autocomplete } from './index.js';

	let { id, disabled, required }: { id?: string; disabled?: boolean; required?: boolean } =
		$props();
</script>

<FormControl {disabled} {required}>
	{#snippet label()}<FormControl.Label id="label">Word</FormControl.Label>{/snippet}
	<Autocomplete {id}>
		<Autocomplete.Input block validationStatus="error" />
		<Autocomplete.Overlay>
			<Autocomplete.Menu {items} aria-labelledby="label" />
		</Autocomplete.Overlay>
	</Autocomplete>
	{#snippet caption()}<FormControl.Caption>A word one knows</FormControl.Caption>{/snippet}
	{#snippet validation()}
		<FormControl.Validation variant="error">Not a word</FormControl.Validation>
	{/snippet}
</FormControl>
