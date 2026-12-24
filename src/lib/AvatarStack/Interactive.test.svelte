<!-- An AvatarStack that holds a button, or doesn't. -->
<script lang="ts">
	import AvatarStack from './AvatarStack.svelte';

	let { button }: { button: boolean } = $props();
</script>

<AvatarStack>
	{#if button}<button type="button">Click me</button>{/if}
</AvatarStack>
