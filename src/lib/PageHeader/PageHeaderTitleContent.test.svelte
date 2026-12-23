<!--
	A PageHeader whose TitleArea holds the content given after its Title, with a ContextArea, a
	LeadingAction, both or neither.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { PageHeader } from './index.js';

	let {
		content,
		contextArea = false,
		leadingAction = false
	}: { content: Snippet; contextArea?: boolean; leadingAction?: boolean } = $props();
</script>

<PageHeader>
	{#if contextArea}
		<PageHeader.ContextArea>Context</PageHeader.ContextArea>
	{/if}
	{#if leadingAction}
		<PageHeader.LeadingAction>Back</PageHeader.LeadingAction>
	{/if}
	<PageHeader.TitleArea>
		<PageHeader.Title>Title</PageHeader.Title>
		{@render content()}
	</PageHeader.TitleArea>
</PageHeader>
