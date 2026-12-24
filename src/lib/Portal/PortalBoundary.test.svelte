<!-- A Portal whose error is caught and handed to `caught`. -->
<script lang="ts">
	import Portal from './Portal.svelte';

	let { containerName, caught }: { containerName: string; caught: (error: unknown) => void } =
		$props();
</script>

<svelte:boundary onerror={caught}>
	<Portal {containerName}>content</Portal>
	{#snippet failed()}failed{/snippet}
</svelte:boundary>
