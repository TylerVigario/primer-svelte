<!-- A group of labels, each of a set width, between two buttons of a page. -->
<script lang="ts">
	import type { LabelGroupCase } from '../../testing/LabelGroupMarkup.js';
	import { LabelGroup } from './index.js';

	let { labels, kind = 'box', width, own }: LabelGroupCase = $props();
</script>

<button type="button">Before</button>
<div class="around" style:width={width === undefined ? undefined : `${width}px`}>
	<LabelGroup {...own}>
		{#each labels as label (label)}
			<LabelGroup.Item>
				{#if kind === 'button'}
					<button type="button" class="label">{label}</button>
				{:else if kind === 'link'}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- The page is the test's own. -->
					<a href="#{label}" class="label">{label}</a>
				{:else}
					<span class="label">{label}</span>
				{/if}
			</LabelGroup.Item>
		{/each}
	</LabelGroup>
</div>
<button type="button">After</button>
