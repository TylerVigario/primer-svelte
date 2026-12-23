<!--
	The custom input of Forwarding.test.svelte, in a labelled FormControl with the props given as
	`fc`, or in none when `bare`. `captioned` gives the FormControl a caption, "Hint".
-->
<script lang="ts">
	import type { FormControlProps } from './types.js';
	import Forwarding from './Forwarding.test.svelte';
	import { FormControl } from './index.js';

	let {
		bare = false,
		captioned = false,
		fc = {},
		external,
		onforwarded
	}: {
		bare?: boolean;
		captioned?: boolean;
		fc?: Omit<FormControlProps, 'children' | 'label' | 'caption'>;
		external: Record<string, unknown>;
		onforwarded?: (props: Record<string, unknown>) => void;
	} = $props();
</script>

{#snippet label()}
	<FormControl.Label>Label</FormControl.Label>
{/snippet}

{#snippet caption()}
	<FormControl.Caption>Hint</FormControl.Caption>
{/snippet}

{#if bare}
	<Forwarding {external} {onforwarded} />
{:else}
	<FormControl {...fc} {label} caption={captioned ? caption : undefined}>
		<Forwarding {external} {onforwarded} />
	</FormControl>
{/if}
