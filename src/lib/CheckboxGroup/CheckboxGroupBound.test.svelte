<!--
	A CheckboxGroup of three checkboxes whose value is bound to the fixture's own state, which starts
	as `start`. The state shows as JSON in the first span, the second shows it as it was when the
	group's onchange ran, and the third shows what onchange was given. Buttons set the state to the
	third checkbox's value, add that value to the state's own list, and set it to an empty list and
	to undefined. `checkboxes` gives each checkbox more props. They are spans, as in CheckboxBound.
-->
<script lang="ts">
	import Checkbox from '../Checkbox/Checkbox.svelte';
	import type { CheckboxProps } from '../Checkbox/types.js';
	import { CheckboxGroup } from './index.js';
	import type { CheckboxGroupProps } from './types.js';

	let {
		start,
		checkboxes = {},
		...props
	}: Omit<CheckboxGroupProps, 'value' | 'onchange' | 'children'> & {
		start?: string[];
		checkboxes?: Record<string, Partial<CheckboxProps>>;
	} = $props();

	// svelte-ignore state_referenced_locally
	let value: CheckboxGroupProps['value'] = $state(start);
	let seen = $state('');
	let given = $state('');
</script>

<span id="bound-label">Bound</span>
<CheckboxGroup
	aria-labelledby="bound-label"
	{...props}
	bind:value
	onchange={(selected) => {
		seen = JSON.stringify(value);
		given = JSON.stringify(selected);
	}}
>
	{#each ['one', 'two', 'three'] as choice (choice)}
		<Checkbox value={choice} aria-label={`Choice ${choice}`} {...checkboxes[choice]} />
	{/each}
</CheckboxGroup>
<span data-testid="value">{JSON.stringify(value)}</span>
<span data-testid="seen">{seen}</span>
<span data-testid="given">{given}</span>
<button type="button" onclick={() => (value = ['three'])}>Set three</button>
<button type="button" onclick={() => value?.push('three')}>Add three</button>
<button type="button" onclick={() => (value = [])}>Set none</button>
<button type="button" onclick={() => (value = undefined)}>Unset</button>
