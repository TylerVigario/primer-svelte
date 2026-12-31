<!--
	Not in Primer's, whose Breadcrumbs counts its children itself, which a Svelte component can't. Svelte's
	server draws a component again when one inside it changes a value it has bound, and so it draws a
	Breadcrumbs once more with the number of its crumbs.
-->
<!--
	@component
	The crumbs of a Breadcrumbs, which it counts.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setBreadcrumbsContext, type BreadcrumbsRow } from './BreadcrumbsContext.js';

	let {
		firstTotal = $bindable(),
		row,
		children
	}: {
		/** How many crumbs there are, as they are first drawn. Undefined until then. */
		firstTotal: number | undefined;
		row: BreadcrumbsRow;
		children: Snippet | undefined;
	} = $props();

	// Not state, as it is only for the first draw, of which the server's is one.
	let claimed = 0;

	setBreadcrumbsContext({
		get row() {
			return row;
		},
		claimPlace() {
			claimed += 1;
			firstTotal = claimed;
			return claimed - 1;
		}
	});
</script>

{@render children?.()}
