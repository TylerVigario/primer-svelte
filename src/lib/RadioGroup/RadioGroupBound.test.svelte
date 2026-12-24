<!--
	A RadioGroup of three radios whose value is bound to the fixture's own state, which starts as
	`start`. The state shows as JSON in the first span, and the second shows it as it was when the
	group's onchange ran. Buttons set the state to the third radio's value, to null and to
	undefined. `radios` gives each radio more props. They are spans, as in CheckboxBound.
-->
<script lang="ts">
	import Radio from '../Radio/Radio.svelte';
	import type { RadioProps } from '../Radio/types.js';
	import { RadioGroup } from './index.js';
	import type { RadioGroupProps } from './types.js';

	let {
		start,
		radios = {},
		...props
	}: Omit<RadioGroupProps, 'value' | 'onchange' | 'name' | 'children'> & {
		start?: string | null;
		radios?: Record<string, Partial<RadioProps>>;
	} = $props();

	// svelte-ignore state_referenced_locally
	let value: RadioGroupProps['value'] = $state(start);
	let seen = $state('');
</script>

<span id="bound-label">Bound</span>
<RadioGroup
	name="bound"
	aria-labelledby="bound-label"
	{...props}
	bind:value
	onchange={() => {
		seen = JSON.stringify(value);
	}}
>
	{#each ['one', 'two', 'three'] as choice (choice)}
		<Radio value={choice} aria-label={`Choice ${choice}`} {...radios[choice]} />
	{/each}
</RadioGroup>
<span data-testid="value">{JSON.stringify(value)}</span>
<span data-testid="seen">{seen}</span>
<button type="button" onclick={() => (value = 'three')}>Set three</button>
<button type="button" onclick={() => (value = null)}>Set none</button>
<button type="button" onclick={() => (value = undefined)}>Unset</button>
