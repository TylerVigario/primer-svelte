<!--
	Test page: a Timeline with the parts of a case, in an element of its own.
-->
<script lang="ts">
	import type { TimelineCase } from '../../testing/TimelineMarkup.js';
	import { Timeline } from './index.js';

	let { own = {}, parts = [] }: TimelineCase = $props();
</script>

<div>
	<Timeline {...own}>
		{#each parts as part, index (index)}
			{#if 'break' in part}
				<Timeline.Break {...part.break} />
			{:else}
				<Timeline.Item {...part.own}>
					{#if part.avatar}
						<Timeline.Avatar {...part.avatar}><b class="picture"></b></Timeline.Avatar>
					{/if}
					{#if part.badge}
						<Timeline.Badge {...part.badge}><svg width="16" height="16"></svg></Timeline.Badge>
					{/if}
					<Timeline.Body {...part.body}>{part.words}</Timeline.Body>
					{#if part.buttons}
						<Timeline.Actions {...part.actions}>
							{#each part.buttons as words (words)}<button type="button">{words}</button>{/each}
						</Timeline.Actions>
					{/if}
				</Timeline.Item>
			{/if}
		{/each}
	</Timeline>
</div>
