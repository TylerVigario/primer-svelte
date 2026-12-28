<!--
	A RadioGroup with the label, caption and validation message given, each with its text, and a
	radio in a FormControl of its own for each radio given, as Primer's tests draw them.
	`child` draws a span instead of the radios; `text` draws loose text among them.
-->
<script lang="ts">
	import type {
		CheckboxOrRadioGroupCaptionProps,
		CheckboxOrRadioGroupLabelProps,
		CheckboxOrRadioGroupValidationProps
	} from '../internal/components/CheckboxOrRadioGroup/types.js';
	import { FormControl } from '../FormControl/index.js';
	import Radio from '../Radio/Radio.svelte';
	import type { RadioProps } from '../Radio/types.js';
	import { RadioGroup } from './index.js';
	import type { RadioGroupProps } from './types.js';

	type Texted<T> = Omit<T, 'children'> & { text: string };

	let {
		label: labelGiven,
		caption: captionGiven,
		validation: validationGiven,
		radios = [],
		child = false,
		text,
		...props
	}: Omit<RadioGroupProps, 'label' | 'caption' | 'validation'> & {
		label?: Texted<CheckboxOrRadioGroupLabelProps>;
		caption?: Texted<CheckboxOrRadioGroupCaptionProps>;
		validation?: Texted<CheckboxOrRadioGroupValidationProps>;
		radios?: (RadioProps & { labelText: string })[];
		child?: boolean;
		text?: string;
	} = $props();

	// Each is read only where it is given.
	const { text: labelText, ...labelProps } = $derived(labelGiven!);
	const { text: captionText, ...captionProps } = $derived(captionGiven!);
	const { text: validationText, ...validationProps } = $derived(validationGiven!);
</script>

{#snippet label()}
	<RadioGroup.Label {...labelProps}>{labelText}</RadioGroup.Label>
{/snippet}

{#snippet caption()}
	<RadioGroup.Caption {...captionProps}>{captionText}</RadioGroup.Caption>
{/snippet}

{#snippet validation()}
	<RadioGroup.Validation {...validationProps}>{validationText}</RadioGroup.Validation>
{/snippet}

{#snippet option(labelText: string, radio: RadioProps)}
	{#snippet optionLabel()}
		<FormControl.Label>{labelText}</FormControl.Label>
	{/snippet}
	<FormControl layout="horizontal" label={optionLabel}><Radio {...radio} /></FormControl>
{/snippet}

<RadioGroup
	{...props}
	label={labelGiven && label}
	caption={captionGiven && caption}
	validation={validationGiven && validation}
>
	{#if child}<span>A</span>{/if}{text}{#each radios as { labelText, ...radio } (radio.value)}
		{@render option(labelText, radio)}
	{/each}
</RadioGroup>
