<!-- A PageLayout with space in it, holding one without. -->
<script lang="ts">
	import { PageLayout } from '../index.js';
</script>

{#snippet header()}<PageLayout.Header>Header</PageLayout.Header>{/snippet}

<PageLayout {header}>
	<PageLayout.Content padding="normal">
		<div data-testid="inner">
			<PageLayout padding="none" rowGap="none" columnGap="none" {header}>
				<PageLayout.Content>Content</PageLayout.Content>
				<PageLayout.Pane>Pane</PageLayout.Pane>
			</PageLayout>
		</div>
	</PageLayout.Content>
	<PageLayout.Pane>Pane</PageLayout.Pane>
</PageLayout>
