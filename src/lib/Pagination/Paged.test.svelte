<!-- A Pagination, which draws its own links or, if `rendered`, is given them by a renderPage. -->
<script lang="ts">
	import Pagination from './Pagination.svelte';
	import type { PageProps, PaginationProps } from './types.js';

	let { rendered = false, ...pagination }: PaginationProps & { rendered?: boolean } = $props();
</script>

{#if rendered}
	<Pagination {...pagination}>
		{#snippet renderPage({ number, children, ...props }: PageProps)}
			<a {...props} data-number={number}>{@render children()}</a>
		{/snippet}
	</Pagination>
{:else}
	<Pagination {...pagination} />
{/if}
