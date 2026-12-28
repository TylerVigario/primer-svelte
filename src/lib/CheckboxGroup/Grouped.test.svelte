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

	// Each is read only where it is given.
	const { text: labelText, ...labelProps } = $derived(labelGiven!);
	const { text: captionText, ...captionProps } = $derived(captionGiven!);
	const { text: validationText, ...validationProps } = $derived(validationGiven!);
</script>

{#snippet label()}
	<CheckboxGroup.Label {...labelProps}>{labelText}</CheckboxGroup.Label>
{/snippet}

{#snippet caption()}
	<CheckboxGroup.Caption {...captionProps}>{captionText}</CheckboxGroup.Caption>
{/snippet}

{#snippet validation()}
	<CheckboxGroup.Validation {...validationProps}>{validationText}</CheckboxGroup.Validation>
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
