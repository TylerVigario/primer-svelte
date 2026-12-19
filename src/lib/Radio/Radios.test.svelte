<!-- Radios in a form, inside a RadioGroup's context when given one, as Primer's tests draw them. -->
<script lang="ts">
	import { setRadioGroupContext, type RadioGroupContext } from '../RadioGroup/RadioGroupContext.js';
	import Radio from './Radio.svelte';
	import type { RadioProps } from './types.js';

	let { group, radios }: { group?: RadioGroupContext; radios: RadioProps[] } = $props();

	// A context is set once, as the component is set up, so the group it is drawn with is the one.
	// svelte-ignore state_referenced_locally
	if (group) setRadioGroupContext(group);
</script>

<form>
	{#each radios as radio (radio.value)}
		<Radio {...radio} />
	{/each}
</form>
