<!-- A SplitPageLayout whose pane and sidebar can be resized, with their widths bound. -->
<script lang="ts">
	import { SplitPageLayout } from '../index.js';

	let paneWidth = $state<number | undefined>(300);
	let sidebarWidth = $state<number | undefined>(400);
</script>

<SplitPageLayout>
	{#snippet sidebar()}
		<SplitPageLayout.Sidebar resizable bind:currentWidth={sidebarWidth}>
			Sidebar
		</SplitPageLayout.Sidebar>
	{/snippet}
	<SplitPageLayout.Content>
		<output>{paneWidth} {sidebarWidth}</output>
	</SplitPageLayout.Content>
	<SplitPageLayout.Pane resizable bind:currentWidth={paneWidth}>Pane</SplitPageLayout.Pane>
</SplitPageLayout>
