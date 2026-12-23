<!--
	A PageHeader whose TitleArea and Navigation are drawn from snippets, as React would give them in
	fragments.
-->
<script lang="ts">
	import { PageHeader } from './index.js';

	let { hasBorder = false }: { hasBorder?: boolean } = $props();
</script>

{#snippet title()}
	<PageHeader.TitleArea variant="large">
		<PageHeader.Title>Title</PageHeader.Title>
	</PageHeader.TitleArea>
{/snippet}

{#snippet navigation()}
	<PageHeader.Navigation as="nav" aria-label="Custom">Navigation</PageHeader.Navigation>
{/snippet}

<PageHeader role="banner" {hasBorder}>
	{@render title()}
	{@render navigation()}
</PageHeader>
