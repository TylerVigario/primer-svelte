<!-- A ProgressBar of its own progress, or of the given items, each with the text in it, if any. -->
<script lang="ts">
	import { ProgressBar } from './index.js';
	import type { ProgressBarItemProps, ProgressBarProps } from './types.js';

	let {
		items,
		...bar
	}: Omit<ProgressBarProps, 'children'> & {
		items?: (Omit<ProgressBarItemProps, 'children'> & { text?: string })[];
	} = $props();
</script>

<!-- prettier-ignore -->
{#if items}<ProgressBar {...bar}>{#each items as { text, ...item }, index (index)}<ProgressBar.Item {...item}>{text}</ProgressBar.Item>{/each}</ProgressBar>{:else}<ProgressBar {...bar} />{/if}
