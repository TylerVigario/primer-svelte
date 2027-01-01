<!--
	Test page: several switches, as the server draws them.
-->
<script lang="ts">
	import ToggleSwitchCase from './ToggleSwitchCase.test.svelte';

	let { switches }: { switches: Record<string, unknown>[] } = $props();
</script>

{#each switches as own, index (index)}
	<ToggleSwitchCase {own} />
{/each}
