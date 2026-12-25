<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Summary in
	packages/react/src/Details/Details.tsx, in github.com/primer/react.

	It departs from Primer only in that it takes no `as`. Primer's draws a tag its `as` names with a
	stray as="summary", which doesn't open the Details and is hidden while it is closed. A component
	as `as` doesn't fit here, as Svelte draws an element by its name.
-->
<!--
	@component
	The summary of a Details, which shows while it is closed, and opens and closes it.
-->
<script lang="ts">
	import type { DetailsSummaryProps } from './types.js';

	let { children, ...rest }: DetailsSummaryProps = $props();
</script>

<summary {...rest} data-component="Details.Summary">{@render children?.()}</summary>
