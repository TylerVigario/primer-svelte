<!--
	A CheckboxGroup with the label, caption and validation message given, each with its text, and a
	checkbox in a FormControl of its own for each checkbox given, as Primer's tests draw them.
	`wrapped` puts each FormControl in a div. `child` draws a span instead of the checkboxes;
	`text` draws loose text among them.
-->
<script lang="ts">
	import Checkbox from '../Checkbox/Checkbox.svelte';
	import type { CheckboxProps } from '../Checkbox/types.js';
	import { FormControl } from '../FormControl/index.js';
	import type {
		CheckboxOrRadioGroupCaptionProps,
		CheckboxOrRadioGroupLabelProps,
		CheckboxOrRadioGroupValidationProps
	} from '../internal/components/CheckboxOrRadioGroup/types.js';
	import { CheckboxGroup } from './index.js';
	import type { CheckboxGroupProps } from './types.js';

	type Texted<T> = Omit<T, 'children'> & { text: string };

	let {
		label: labelGiven,
		caption: captionGiven,
		validation: validationGiven,
		checkboxes = [],
		wrapped = false,
		child = false,
		text,
		...props
	}: Omit<CheckboxGroupProps, 'label' | 'caption' | 'validation'> & {
		label?: Texted<CheckboxOrRadioGroupLabelProps>;
		caption?: Texted<CheckboxOrRadioGroupCaptionProps>;
		validation?: Texted<CheckboxOrRadioGroupValidationProps>;
		checkboxes?: (CheckboxProps & { labelText: string })[];
		wrapped?: boolean;
		child?: boolean;
		text?: string;
	} = $props();
</script>

{#snippet label()}
	{@const { text, ...given } = labelGiven!}
	<CheckboxGroup.Label {...given}>{text}</CheckboxGroup.Label>
{/snippet}

{#snippet caption()}
	{@const { text, ...given } = captionGiven!}
	<CheckboxGroup.Caption {...given}>{text}</CheckboxGroup.Caption>
{/snippet}

{#snippet validation()}
	{@const { text, ...given } = validationGiven!}
	<CheckboxGroup.Validation {...given}>{text}</CheckboxGroup.Validation>
{/snippet}

{#snippet option(labelText: string, checkbox: CheckboxProps)}
	{#snippet optionLabel()}
		<FormControl.Label>{labelText}</FormControl.Label>
	{/snippet}
	{#if wrapped}
		<div>
			<FormControl layout="horizontal" label={optionLabel}><Checkbox {...checkbox} /></FormControl>
		</div>
	{:else}
		<FormControl layout="horizontal" label={optionLabel}><Checkbox {...checkbox} /></FormControl>
	{/if}
{/snippet}

<CheckboxGroup
	{...props}
	label={labelGiven && label}
	caption={captionGiven && caption}
	validation={validationGiven && validation}
>
	{#if child}<span>A</span>{/if}{text}{#each checkboxes as { labelText, ...checkbox } (labelText)}
		{@render option(labelText, checkbox)}
	{/each}
</CheckboxGroup>
