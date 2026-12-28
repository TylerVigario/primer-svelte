<!-- A text input whose value isn't bound, and a button that gives it a limit. -->
<script lang="ts">
	import { TextInput } from './index.js';

	let { start }: { start?: string } = $props();
	// svelte-ignore state_referenced_locally
	let value = $state(start);
	let characterLimit = $state<number>();
</script>

<TextInput aria-label="Name" {value} {characterLimit} />
<button type="button" onclick={() => (characterLimit = 5)}>Limit</button>
<button type="button" onclick={() => (value = 'Cream')}>Set</button>
