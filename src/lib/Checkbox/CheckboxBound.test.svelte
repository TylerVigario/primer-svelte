<!--
	A Checkbox whose checked is bound to the fixture's own state, which starts as `start`. The state
	shows in the first output, and the second shows what it was when the Checkbox's change handler
	ran. A button sets the state.
-->
<script lang="ts">
	import Checkbox from './Checkbox.svelte';
	import type { CheckboxProps } from './types.js';

	let { start, ...props }: Omit<CheckboxProps, 'checked' | 'onchange'> & { start?: boolean } =
		$props();

	// svelte-ignore state_referenced_locally
	let checked = $state(start);
	let seen = $state('');
</script>

<Checkbox
	aria-label="Bound"
	{...props}
	bind:checked
	onchange={() => {
		seen = String(checked);
	}}
/>
<output data-testid="checked">{String(checked)}</output>
<output data-testid="seen">{seen}</output>
<button type="button" onclick={() => (checked = !checked)}>Set checked</button>
