<!--
	Test page: a switch with its name and the text that describes it, given `own`, and one that the page's
	`checked` is bound to if it has one.
-->
<script lang="ts">
	import ToggleSwitch from './ToggleSwitch.svelte';

	let { own = {}, checked = $bindable() }: { own?: Record<string, unknown>; checked?: boolean } =
		$props();
</script>

<div>
	<span id="label">Images</span>
	<span id="caption">In each message</span>
	{#if checked === undefined}
		<ToggleSwitch aria-labelledby="label" {...own} />
	{:else}
		<ToggleSwitch aria-labelledby="label" {...own} bind:checked />
	{/if}
</div>
