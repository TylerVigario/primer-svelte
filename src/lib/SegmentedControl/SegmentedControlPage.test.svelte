<!--
	Test page: a SegmentedControl as a case has it, between two buttons, and the value the page has bound of it.
-->
<script lang="ts">
	import type { ControlCase } from '../../testing/SegmentedControlMarkup.js';
	import SegmentedControlCase from './SegmentedControlCase.test.svelte';

	let {
		value = $bindable(),
		...control
	}: ControlCase & {
		value?: string;
	} = $props();
</script>

<h2 id="heading">Files</h2>
<button type="button">Before</button>
<SegmentedControlCase {...control} bind:value />
<button type="button">After</button>
<output>{value ?? 'none'}</output>
