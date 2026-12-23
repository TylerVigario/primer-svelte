<!--
	A Link with the props given, and the text given as its content, or no content. Given
	`underlines`, it is drawn in a div with that data-a11y-link-underlines, as a page sets it.
-->
<script lang="ts">
	import type { LinkCase } from '../../testing/LinkMarkup.js';
	import Link from './Link.svelte';

	let { text, underlines, ...props }: LinkCase = $props();
</script>

{#snippet link()}
	{#if text === undefined}
		<Link {...props} />
	{:else}
		<Link {...props}>{text}</Link>
	{/if}
{/snippet}

{#if underlines === undefined}
	{@render link()}
{:else}
	<div data-a11y-link-underlines={underlines}>{@render link()}</div>
{/if}
