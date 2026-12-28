<!-- A text input in a FormControl, with a caption and a validation message. -->
<script lang="ts">
	import { FormControl } from '../FormControl/index.js';
	import type { FormControlProps } from '../FormControl/types.js';
	import { TextInput } from './index.js';
	import type { TextInputProps } from './types.js';

	let { control, own }: { control?: Partial<FormControlProps>; own?: TextInputProps } = $props();
</script>

{#snippet label()}<FormControl.Label>Name</FormControl.Label>{/snippet}
{#snippet caption()}<FormControl.Caption>As on the label</FormControl.Caption>{/snippet}
{#snippet validation()}
	<FormControl.Validation variant="error">Too short</FormControl.Validation>
{/snippet}

<FormControl {label} {caption} {validation} {...control}><TextInput {...own} /></FormControl>
