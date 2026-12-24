<!-- A field that takes focus once drawn, and counts how many times it is drawn. -->
<script lang="ts">
	import { getContext, onMount } from 'svelte';

	let {
		count,
		ondraw,
		ondestroy
	}: { count: number; ondraw: (count: number) => void; ondestroy: () => void } = $props();

	let field: HTMLInputElement;

	// Read as it is drawn, so that whatever draws it could follow the count.
	// svelte-ignore state_referenced_locally
	ondraw(count);

	onMount(() => {
		field.focus();
		return ondestroy;
	});
</script>

<input bind:this={field} value={`${getContext<string>('word')} ${count}`} />
