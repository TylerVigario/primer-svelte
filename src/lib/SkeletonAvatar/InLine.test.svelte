<!-- A SkeletonAvatar on a line of text, or the Avatar that takes its place. -->
<script lang="ts">
	import Avatar from '../Avatar/Avatar.svelte';
	import type { AvatarProps } from '../Avatar/types.js';
	import SkeletonAvatar from './SkeletonAvatar.svelte';

	let { loaded, ...avatar }: Pick<AvatarProps, 'size' | 'square'> & { loaded: boolean } = $props();
</script>

<div data-testid="line" style="font: 14px/1.5 sans-serif">
	{#if loaded}<Avatar src="data:," {...avatar} />{:else}<SkeletonAvatar {...avatar} />{/if} monalisa
</div>
