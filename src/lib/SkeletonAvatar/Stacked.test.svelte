<!-- An AvatarStack of the given avatars, as SkeletonAvatars, each on its own or in a span, or as the
     Avatars that take their place. -->
<script lang="ts">
	import Avatar from '../Avatar/Avatar.svelte';
	import type { AvatarProps } from '../Avatar/types.js';
	import AvatarStack from '../AvatarStack/AvatarStack.svelte';
	import type { AvatarStackProps } from '../AvatarStack/types.js';
	import SkeletonAvatar from './SkeletonAvatar.svelte';

	let {
		avatars,
		loaded = false,
		held = false,
		...stack
	}: Omit<AvatarStackProps, 'children'> & {
		avatars: Pick<AvatarProps, 'size' | 'square'>[];
		loaded?: boolean;
		held?: boolean;
	} = $props();
</script>

{#snippet drawn(avatar: Pick<AvatarProps, 'size' | 'square'>)}
	{#if loaded}<Avatar src="data:," {...avatar} />{:else}<SkeletonAvatar {...avatar} />{/if}
{/snippet}

<AvatarStack {...stack}>
	{#each avatars as avatar, index (index)}
		{#if held}<span>{@render drawn(avatar)}</span>{:else}{@render drawn(avatar)}{/if}
	{/each}
</AvatarStack>
