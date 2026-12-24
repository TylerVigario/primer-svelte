<!-- A CounterLabel holding a count, as Primer's tests draw it, or nothing. -->
<script lang="ts">
	import CounterLabel from './CounterLabel.svelte';
	import type { CounterLabelProps } from './types.js';

	let { text, ...props }: CounterLabelProps & { text?: string | number } = $props();
</script>

{#if text === undefined}
	<CounterLabel {...props} />
{:else}
	<CounterLabel {...props}>{text}</CounterLabel>
{/if}
