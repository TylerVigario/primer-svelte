<!--
	A Select of three options, or of the `choices` given, whose value is bound to the fixture's own
	state, which starts as `start`. The state shows as JSON in the first span, and the second shows
	it as it was when the Select's change handler ran. A button sets the state to the third option.
	They are spans, as in CheckboxBound.
-->
<script lang="ts">
	import { Select } from './index.js';
	import type { SelectProps } from './types.js';

	let {
		start,
		choices = ['one', 'two', 'three'],
		...props
	}: Omit<SelectProps, 'value' | 'onchange' | 'children'> & {
		start?: string;
		choices?: string[];
	} = $props();

	// svelte-ignore state_referenced_locally
	let value: SelectProps['value'] = $state(start);
	let seen = $state('');
</script>

<Select
	aria-label="Bound"
	{...props}
	bind:value
	onchange={() => {
		seen = JSON.stringify(value);
	}}
>
	{#each choices as choice (choice)}
		<Select.Option value={choice}>Choice {choice}</Select.Option>
	{/each}
</Select>
<span data-testid="value">{JSON.stringify(value)}</span>
<span data-testid="seen">{seen}</span>
<button type="button" onclick={() => (value = 'three')}>Set value</button>
