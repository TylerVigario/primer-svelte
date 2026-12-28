<!--
	A form with a text input whose value is bound to the page's own, which starts as `start` and is shown
	as JSON. Its action does as `act` says.
-->
<script lang="ts">
	import { EyeIcon } from '../octicons/index.js';
	import { TextInput } from './index.js';
	import type { TextInputActionProps, TextInputProps } from './types.js';

	let {
		start,
		next,
		own,
		action: actionGiven,
		act
	}: {
		start?: TextInputProps['value'];
		next?: TextInputProps['value'];
		own?: TextInputProps;
		action?: TextInputActionProps;
		act?: () => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let value = $state(start);
</script>

{#snippet icon()}<EyeIcon />{/snippet}
{#snippet action()}
	<TextInput.Action {icon} aria-label="Act" onclick={act} {...actionGiven} />
{/snippet}

<form>
	<TextInput
		aria-label="Name"
		{...own}
		bind:value
		trailingAction={act || actionGiven ? action : undefined}
	/>
	<button type="reset">Reset</button>
</form>
<span data-testid="value">{String(JSON.stringify(value))}</span>
<button type="button" onclick={() => (value = next)}>Set</button>
<div id="results" tabindex="-1">Results</div>
