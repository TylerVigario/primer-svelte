<!--
	Test page: items of an UnderlineNav that a component of the page's own draws.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { texts, item }: { texts: string[]; item: Snippet<[text: string]> } = $props();
</script>

{#each texts as text (text)}{@render item(text)}{/each}
