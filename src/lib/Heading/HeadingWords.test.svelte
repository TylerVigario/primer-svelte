<!--
	A Heading with the props given, and the text given as its content, or no content.
-->
<script lang="ts">
	import Heading from './Heading.svelte';
	import type { HeadingProps } from './types.js';

	let { text, ...props }: HeadingProps & { text?: string } = $props();
</script>

{#if text === undefined}
	<Heading {...props} />
{:else}
	<Heading {...props}>{text}</Heading>
{/if}
