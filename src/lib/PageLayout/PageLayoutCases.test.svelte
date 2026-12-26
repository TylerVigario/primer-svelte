<!-- A PageLayout with the parts it is given props for, each holding its name. -->
<script lang="ts">
	import { PageLayout } from '../index.js';
	import type { PageLayoutCase } from '../../testing/PageLayoutMarkup.js';

	let { layout, header, content, pane, sidebar, footer }: PageLayoutCase = $props();
</script>

{#snippet headerPart()}<PageLayout.Header {...header}>Header</PageLayout.Header>{/snippet}
{#snippet sidebarPart()}<PageLayout.Sidebar {...sidebar}>Sidebar</PageLayout.Sidebar>{/snippet}
{#snippet footerPart()}<PageLayout.Footer {...footer}>Footer</PageLayout.Footer>{/snippet}

<PageLayout
	{...layout}
	header={header && headerPart}
	sidebar={sidebar && sidebarPart}
	footer={footer && footerPart}
>
	{#if content}<PageLayout.Content {...content}>Content</PageLayout.Content>{/if}
	{#if pane}<PageLayout.Pane {...pane}>Pane</PageLayout.Pane>{/if}
</PageLayout>
