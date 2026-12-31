<!--
	Test page: several segmented controls, as the server draws them.
-->
<script lang="ts">
	import type { ControlCase } from '../../testing/SegmentedControlMarkup.js';
	import SegmentedControlCase from './SegmentedControlCase.test.svelte';

	let { controls }: { controls: ControlCase[] } = $props();
</script>

{#each controls as control, index (index)}
	<SegmentedControlCase {...control} />
{/each}
