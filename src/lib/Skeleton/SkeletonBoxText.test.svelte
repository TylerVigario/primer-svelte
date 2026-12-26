<!-- A SkeletonBox holding text, or nothing. -->
<script lang="ts">
	import SkeletonBox from './SkeletonBox.svelte';
	import type { SkeletonBoxProps } from './types.js';

	let { text, ...props }: SkeletonBoxProps & { text?: string } = $props();
</script>

{#if text === undefined}
	<SkeletonBox {...props} />
{:else}
	<SkeletonBox {...props}><b>{text}</b></SkeletonBox>
{/if}
