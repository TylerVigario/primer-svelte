<!-- A textarea whose value isn't bound, and buttons that give it another and a limit. -->
<script lang="ts">
	import { Textarea } from './index.js';

	let { start }: { start?: string } = $props();
	// svelte-ignore state_referenced_locally
	let value = $state(start);
	let characterLimit = $state<number>();
</script>

<Textarea aria-label="Notes" {value} {characterLimit} />
<button type="button" onclick={() => (characterLimit = 5)}>Limit</button>
<button type="button" onclick={() => (value = 'Cream')}>Set</button>
