<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): OptGroup in
	packages/react/src/Select/Select.tsx, in github.com/primer/react.

	It leaves out nothing, and departs from Primer in nothing.
-->
<!--
	@component
	A labelled group of options in a Select.
-->
<script lang="ts">
	import type { SelectOptGroupProps } from './types.js';

	let { children, ...props }: SelectOptGroupProps = $props();
</script>

<optgroup {...props} data-component="Select.OptGroup">{@render children?.()}</optgroup>
