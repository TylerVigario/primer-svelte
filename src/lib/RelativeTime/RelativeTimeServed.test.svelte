<script lang="ts">
	import RelativeTime from './RelativeTime.svelte';
	import type { RelativeTimeProps } from './types.js';

	let { times }: { times: RelativeTimeProps[] } = $props();
</script>

{#each times as time, index (index)}
	<p>Changed <RelativeTime {...time} />.</p>
{/each}
<p><RelativeTime datetime="2026-11-03T15:04:00Z">November 3, 2026</RelativeTime></p>
