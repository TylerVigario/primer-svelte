<!--
	Test page: several breadcrumbs, as the server draws them.
-->
<script lang="ts">
	import type { BreadcrumbsCase as Case } from '../../testing/BreadcrumbsMarkup.js';
	import BreadcrumbsCase from './BreadcrumbsCase.test.svelte';

	let { trails }: { trails: Case[] } = $props();
</script>

{#each trails as trail, index (index)}
	<BreadcrumbsCase {...trail} />
{/each}
