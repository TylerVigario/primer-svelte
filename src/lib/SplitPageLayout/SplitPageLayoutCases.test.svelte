<!-- A SplitPageLayout with the parts it is given props for, each holding its name. -->
<script lang="ts">
	import { SplitPageLayout } from '../index.js';
	import type { SplitPageLayoutCase } from '../../testing/SplitPageLayoutMarkup.js';

	let { layout, header, content, pane, sidebar, footer }: SplitPageLayoutCase = $props();
</script>

{#snippet headerPart()}<SplitPageLayout.Header {...header}>Header</SplitPageLayout.Header>{/snippet}
{#snippet sidebarPart()}<SplitPageLayout.Sidebar {...sidebar}>
		Sidebar
	</SplitPageLayout.Sidebar>{/snippet}
{#snippet footerPart()}<SplitPageLayout.Footer {...footer}>Footer</SplitPageLayout.Footer>{/snippet}

<SplitPageLayout
	{...layout}
	header={header && headerPart}
	sidebar={sidebar && sidebarPart}
	footer={footer && footerPart}
>
	{#if content}<SplitPageLayout.Content {...content}>Content</SplitPageLayout.Content>{/if}
	{#if pane}<SplitPageLayout.Pane {...pane}>Pane</SplitPageLayout.Pane>{/if}
</SplitPageLayout>
