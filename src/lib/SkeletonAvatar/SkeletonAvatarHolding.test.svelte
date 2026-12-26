<!-- A SkeletonAvatar holding text, or nothing. -->
<script lang="ts">
	import SkeletonAvatar from './SkeletonAvatar.svelte';
	import type { SkeletonAvatarProps } from './types.js';

	let { text, ...props }: SkeletonAvatarProps & { text?: string } = $props();
</script>

{#if text === undefined}
	<SkeletonAvatar {...props} />
{:else}
	<SkeletonAvatar {...props}><b>{text}</b></SkeletonAvatar>
{/if}
