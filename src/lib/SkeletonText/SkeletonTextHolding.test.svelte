<!-- A SkeletonText whose lines hold text, or nothing. `told` is handed its ref as it changes. -->
<script lang="ts">
	import SkeletonText from './SkeletonText.svelte';
	import type { SkeletonTextProps } from './types.js';

	let {
		text,
		told,
		...props
	}: Omit<SkeletonTextProps, 'ref'> & {
		text?: string;
		told?: (ref: HTMLDivElement | null | undefined) => void;
	} = $props();

	let ref = $state<HTMLDivElement>();

	$effect(() => told?.(ref));
</script>

{#if text === undefined}
	<SkeletonText {...props} bind:ref />
{:else}
	<SkeletonText {...props} bind:ref><b>{text}</b></SkeletonText>
{/if}
