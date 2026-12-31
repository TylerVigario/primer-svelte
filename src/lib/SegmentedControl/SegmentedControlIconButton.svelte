<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SegmentedControl/SegmentedControlIconButton.tsx, with its rule in
	SegmentedControl.module.css, in github.com/primer/react.

	It leaves out what SegmentedControlSegment.svelte does.

	It departs from Primer as SegmentedControlSegment does, and in that:
	- `defaultSelected` isn't put on the button, where it means nothing. Primer's is, which React logs an error
	  for (primer/react issue 9621).
	- its icon is a snippet.
-->
<!--
	@component
	A segment with an icon in place of a label. Its `aria-label` names it, and is shown in a tooltip.
-->
<script lang="ts">
	import SegmentedControlSegment from './SegmentedControlSegment.svelte';
	import type { SegmentedControlIconButtonProps } from './types.js';

	let {
		'aria-label': ariaLabel,
		icon,
		class: className,
		description,
		tooltipDirection,
		...rest
	}: SegmentedControlIconButtonProps = $props();
</script>

{#snippet label()}{ariaLabel}{/snippet}

<SegmentedControlSegment
	{...rest}
	data-component="SegmentedControl.IconButton"
	aria-label={description ? ariaLabel : undefined}
	class="IconButton"
	itemClass={className}
	content={icon}
	{label}
	visual={icon}
	tooltip={{
		text: description || ariaLabel,
		isDescription: Boolean(description),
		direction: tooltipDirection
	}}
/>
