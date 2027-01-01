<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineBreak in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- it covers nothing. Primer's has the page's background, by which it covers the line of the item after it
	  and, with that, the top of a button in a condensed one (primer/react issue 9637), what the timeline is on
	  where that has another color (issue 9639), and what comes after the timeline where it is its last
	  part (issue 9638).
	- its ref is a bindable prop, where React forwards a ref, and its classes are as Timeline's.
-->
<!--
	@component
	A line between two events of a Timeline, for the eye alone.
-->
<script lang="ts">
	import type { TimelineBreakProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: TimelineBreakProps = $props();
</script>

<li bind:this={ref} {...rest} class={[className, 'TimelineBreak']} role="presentation">
	{@render children?.()}
</li>

<style>
	.TimelineBreak {
		height: var(--base-size-24);
		margin: 0;
		margin-bottom: calc(-1 * var(--base-size-16));
		border: 0;
		border-top: var(--borderWidth-thicker) solid var(--borderColor-default);

		&:has(+ :global([data-condensed])) {
			margin-bottom: calc(-1 * var(--base-size-12));
		}

		&:last-child {
			margin-bottom: 0;
		}
	}
</style>
