<!--
	A FormControl drawn from a case: its props, each part given with its text, and its input, a
	Select with one option, a Checkbox or a Radio, or a plain text input when `custom`. A leading
	visual is GitHub's mark, labelled. `text` draws loose text after the input.
-->
<script lang="ts">
	import type { FormControlCase } from '../../testing/FormControlMarkup.js';
	import Checkbox from '../Checkbox/Checkbox.svelte';
	import MarkGithubIcon from '../octicons/__generated__/MarkGithubIcon.svelte';
	import Radio from '../Radio/Radio.svelte';
	import { Select } from '../Select/index.js';
	import { FormControl } from './index.js';

	let {
		fc = {},
		label: labelGiven,
		input,
		custom = false,
		caption: captionGiven,
		validation: validationGiven,
		leadingVisual: visualGiven = false,
		text
	}: FormControlCase & { text?: string } = $props();

	// Each is read only where it is given.
	const { text: labelText, ...labelProps } = $derived(labelGiven!);
	const { text: captionText, ...captionProps } = $derived(captionGiven!);
	const { text: validationText, ...validationProps } = $derived(validationGiven!);
</script>

{#snippet label()}
	<FormControl.Label {...labelProps}>{labelText}</FormControl.Label>
{/snippet}

{#snippet caption()}
	<FormControl.Caption {...captionProps}>{captionText}</FormControl.Caption>
{/snippet}

{#snippet validation()}
	<FormControl.Validation {...validationProps}>{validationText}</FormControl.Validation>
{/snippet}

{#snippet leadingVisual()}
	<FormControl.LeadingVisual><MarkGithubIcon aria-label="Icon label" /></FormControl.LeadingVisual>
{/snippet}

<FormControl
	{...fc}
	label={labelGiven ? label : undefined}
	caption={captionGiven ? caption : undefined}
	validation={validationGiven ? validation : undefined}
	leadingVisual={visualGiven ? leadingVisual : undefined}
>
	{#if input?.type === 'select'}
		<Select {...input.props}><Select.Option value="one">One</Select.Option></Select>
	{:else if input?.type === 'checkbox'}
		<Checkbox {...input.props} />
	{:else if input?.type === 'radio'}
		<Radio {...input.props} />
	{/if}{#if custom}<input type="text" />{/if}{#if text}{text}{/if}
</FormControl>
