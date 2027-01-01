<!--
	Test page: a Timeline for each of several cases, as the server draws them.
-->
<script lang="ts">
	import { timelines } from '../../testing/TimelineMarkup.js';
	import TimelineCase from './TimelineCase.test.svelte';

	let { names }: { names: string[] } = $props();
</script>

{#each names as name (name)}
	<TimelineCase {...timelines[name]} />
{/each}
