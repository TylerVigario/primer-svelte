<!--
	A CheckboxGroup of three checkboxes, each in a horizontal FormControl, the first of them
	required, as Primer's FormControl test draws them. `disabled` disables the group.
-->
<script lang="ts">
	import Checkbox from '../Checkbox/Checkbox.svelte';
	import { CheckboxGroup } from '../CheckboxGroup/index.js';
	import { FormControl } from './index.js';

	let { disabled = false }: { disabled?: boolean } = $props();

	const options = [
		{ value: 'checkOne', text: 'Checkbox one', testId: 'checkbox-1', required: true },
		{ value: 'checkTwo', text: 'Checkbox two', testId: 'checkbox-2', required: false },
		{ value: 'checkThree', text: 'Checkbox three', testId: 'checkbox-3', required: false }
	];
</script>

{#snippet groupLabel()}
	<CheckboxGroup.Label>Checkboxes</CheckboxGroup.Label>
{/snippet}

<CheckboxGroup {disabled} label={groupLabel}>
	{#each options as option (option.value)}
		{#snippet label()}
			<FormControl.Label>{option.text}</FormControl.Label>
		{/snippet}
		{#snippet caption()}
			<FormControl.Caption>About {option.text}</FormControl.Caption>
		{/snippet}
		<FormControl layout="horizontal" required={option.required} {label} {caption}>
			<Checkbox value={option.value} data-testid={option.testId} />
		</FormControl>
	{/each}
</CheckboxGroup>
