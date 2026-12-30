<!--
	A form with a textarea whose value is bound to the page's own, which starts as `start` and is shown as
	JSON.
-->
<script lang="ts">
	import { Textarea } from './index.js';
	import type { TextareaProps } from './types.js';

	let {
		start,
		next,
		own
	}: {
		start?: TextareaProps['value'];
		next?: TextareaProps['value'];
		own?: TextareaProps;
	} = $props();

	// svelte-ignore state_referenced_locally
	let value = $state(start);
</script>

<form>
	<Textarea aria-label="Notes" {...own} bind:value />
	<button type="reset">Reset</button>
</form>
<span data-testid="value">{String(JSON.stringify(value))}</span>
<button type="button" onclick={() => (value = next)}>Set</button>
