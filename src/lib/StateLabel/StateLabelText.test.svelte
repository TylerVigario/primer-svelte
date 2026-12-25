<!-- A StateLabel holding a word, as Primer's tests draw it, or nothing. -->
<script lang="ts">
	import StateLabel from './StateLabel.svelte';
	import type { StateLabelProps } from './types.js';

	let { text, ...props }: StateLabelProps & { text?: string } = $props();
</script>

{#if text === undefined}
	<StateLabel {...props} />
{:else}
	<StateLabel {...props}>{text}</StateLabel>
{/if}
