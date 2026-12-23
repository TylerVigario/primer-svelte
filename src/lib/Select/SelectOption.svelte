<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Option in
	packages/react/src/Select/Select.tsx, in github.com/primer/react.

	It leaves out nothing, and departs from Primer in nothing.
-->
<!--
	@component
	An option in a Select.
-->
<script lang="ts">
	import type { SelectOptionProps } from './types.js';

	let { children, ...props }: SelectOptionProps = $props();
</script>

<option {...props} data-component="Select.Option">{@render children?.()}</option>
