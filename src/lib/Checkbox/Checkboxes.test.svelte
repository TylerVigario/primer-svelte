<!-- Checkboxes in a form, inside a CheckboxGroup's context when given one. -->
<script lang="ts">
	import {
		setCheckboxGroupContext,
		type CheckboxGroupContext
	} from '../CheckboxGroup/CheckboxGroupContext.js';
	import Checkbox from './Checkbox.svelte';
	import type { CheckboxProps } from './types.js';

	let { group, checkboxes }: { group?: CheckboxGroupContext; checkboxes: CheckboxProps[] } =
		$props();

	// A context is set once, as the component is set up, so the group it is drawn with is the one.
	// svelte-ignore state_referenced_locally
	if (group) setCheckboxGroupContext(group);
</script>

<form>
	{#each checkboxes as checkbox, index (index)}
		<Checkbox {...checkbox} />
	{/each}
</form>
