<!--
	A Select with the options given, each a Select.Option unless `raw` draws plain options, and the
	groups given, each a Select.OptGroup of its options. With `label`, a label for it goes first, as
	Primer's tests draw it.
-->
<script lang="ts">
	import { Select } from './index.js';
	import type { SelectOptGroupProps, SelectOptionProps, SelectProps } from './types.js';

	type Choice = SelectOptionProps & { text: string };

	let {
		label,
		options = [],
		groups = [],
		raw = false,
		...props
	}: SelectProps & {
		label?: string;
		options?: Choice[];
		groups?: (SelectOptGroupProps & { options: Choice[] })[];
		raw?: boolean;
	} = $props();
</script>

{#snippet choices(list: Choice[])}
	{#each list as { text, ...option } (option.value)}
		{#if raw}
			<option {...option}>{text}</option>
		{:else}
			<Select.Option {...option}>{text}</Select.Option>
		{/if}
	{/each}
{/snippet}

{#if label}<label for={props.id}>{label}</label>{/if}<Select {...props}>
	{@render choices(options)}{#each groups as { options: grouped, ...group }, i (i)}
		<Select.OptGroup {...group}>{@render choices(grouped)}</Select.OptGroup>
	{/each}
</Select>
