<!-- A Stack holding a Stack.Item for each item given, each with its text, as Primer's tests draw them. -->
<script lang="ts">
	import { Stack } from './index.js';
	import type { StackItemProps, StackProps } from './types.js';

	let {
		items = [],
		child = false,
		...props
	}: StackProps & { items?: (StackItemProps & { text?: string })[]; child?: boolean } = $props();
</script>

<Stack {...props}>
	{#if child}<span data-testid="children"></span>{/if}
	{#each items as { text, ...item }, i (i)}<Stack.Item {...item}>{text}</Stack.Item>{/each}
</Stack>
