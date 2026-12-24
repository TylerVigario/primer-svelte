<!--
	A Checkbox whose checked is bound to the fixture's own state, which starts as `start`. The state
	shows in the first span, and the second shows what it was when the Checkbox's change handler
	ran. A button sets the state. They are spans, not outputs, as a form's reset puts an output back
	to its default value, and WebKit does so by putting a new text node in it, so the output would
	no longer show the state.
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
<span data-testid="checked">{String(checked)}</span>
<span data-testid="seen">{seen}</span>
<button type="button" onclick={() => (checked = !checked)}>Set checked</button>
