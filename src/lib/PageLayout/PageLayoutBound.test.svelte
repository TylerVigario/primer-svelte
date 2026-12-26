<!-- A PageLayout whose pane or sidebar can be resized, and has its `currentWidth` bound to `get` and `set`. -->
<script lang="ts">
	import { PageLayout } from '../index.js';
	import type { PageLayoutPaneProps, PageLayoutSidebarProps } from './types.js';

	type Props = Pick<
		PageLayoutPaneProps & PageLayoutSidebarProps,
		'width' | 'widthStorageKey' | 'onResizeEnd'
	> & {
		part: 'Pane' | 'Sidebar';
		get: () => number | undefined;
		set: (width: number | undefined) => void;
	};

	let { part, get, set, ...props }: Props = $props();
</script>

{#snippet sidebarPart()}
	<PageLayout.Sidebar resizable {...props} bind:currentWidth={get, set}>Sidebar</PageLayout.Sidebar>
{/snippet}

<PageLayout sidebar={part === 'Sidebar' ? sidebarPart : undefined}>
	<PageLayout.Content>Content</PageLayout.Content>
	{#if part === 'Pane'}
		<PageLayout.Pane resizable {...props} bind:currentWidth={get, set}>Pane</PageLayout.Pane>
	{/if}
</PageLayout>
