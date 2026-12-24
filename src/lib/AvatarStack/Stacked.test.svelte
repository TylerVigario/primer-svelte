<!-- An AvatarStack of the given Avatars, each on its own, in a link, or drawn as an img instead. -->
<script lang="ts">
	import Avatar from '../Avatar/Avatar.svelte';
	import type { AvatarProps } from '../Avatar/types.js';
	import Link from '../Link/Link.svelte';
	import AvatarStack from './AvatarStack.svelte';
	import type { AvatarStackProps } from './types.js';

	let {
		avatars = [],
		as,
		...stack
	}: Omit<AvatarStackProps, 'children'> & {
		avatars?: AvatarProps[];
		as?: 'link' | 'img';
	} = $props();
</script>

<!-- prettier-ignore -->
<AvatarStack {...stack}>{#each avatars as avatar, index (index)}{#if as === 'link'}<Link href="#"><Avatar {...avatar} /></Link>{:else if as === 'img'}<img src={avatar.src} alt="" />{:else}<Avatar {...avatar} />{/if}{/each}</AvatarStack>
