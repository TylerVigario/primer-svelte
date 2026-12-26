<!-- A PageLayout whose pane and sidebar stick, 300 pixels high, with content that can grow, shrink, and come and go. -->
<script lang="ts">
	import { PageLayout } from '../index.js';

	interface Props {
		height?: number;
		width?: string;
		text?: string;
		more?: number[];
		label?: string;
		labelledBy?: string;
	}

	let {
		height = 50,
		width = 'auto',
		text,
		more = [],
		label = 'Beside',
		labelledBy
	}: Props = $props();
</script>

{#snippet content()}
	<div data-testid="content" style="height: {height}px; width: {width}">x</div>
	{#if text}{text}{/if}
	{#each more as item (item)}<div style="height: {item}px">x</div>{/each}
{/snippet}

<PageLayout padding="none">
	{#snippet sidebar()}
		<PageLayout.Sidebar
			sticky
			style="height: 300px"
			aria-label={label}
			aria-labelledby={labelledBy}
		>
			{@render content()}
		</PageLayout.Sidebar>
	{/snippet}
	<PageLayout.Content>Content</PageLayout.Content>
	<PageLayout.Pane sticky style="height: 300px" aria-label={label} aria-labelledby={labelledBy}>
		{@render content()}
	</PageLayout.Pane>
</PageLayout>
