<!--
	Test page: a Timeline in an item of another, which is clipped and whose items are condensed. That item has a
	badge, unless told not to.
-->
<script lang="ts">
	import { Timeline } from './index.js';

	let { hasBadge = true }: { hasBadge?: boolean } = $props();
</script>

<Timeline aria-label="Outer" clipSidebar>
	<Timeline.Item condensed>
		{#if hasBadge}<Timeline.Badge>B</Timeline.Badge>{/if}
		<Timeline.Body>
			Outer
			<Timeline aria-label="Inner">
				{#each ['First', 'Second'] as words (words)}
					<Timeline.Item>
						<Timeline.Avatar>A</Timeline.Avatar>
						<Timeline.Badge>B</Timeline.Badge>
						<Timeline.Body>{words}</Timeline.Body>
					</Timeline.Item>
				{/each}
			</Timeline>
		</Timeline.Body>
	</Timeline.Item>
</Timeline>
