<!-- Two groups of links on one page, which show the rest of their labels inline. -->
<script lang="ts">
	import { numbered } from '../../testing/LabelGroupMarkup.js';
	import LabelGroupCase from './LabelGroupCase.test.svelte';
</script>

{#each [3, 2] as visibleChildCount (visibleChildCount)}
	<LabelGroupCase
		labels={numbered(5)}
		kind="link"
		own={{ overflowStyle: 'inline', visibleChildCount }}
	/>
{/each}
