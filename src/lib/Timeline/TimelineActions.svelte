<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineActions in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- there is always space between it and the words before it, which can touch Primer's (primer/react issue
	  9645).
	- on a narrow timeline, what doesn't fit on its row goes on to the next. In Primer's, it runs out of the
	  timeline (issue 9643).
	- it is at the end of the line in right-to-left text too (issue 9636).
	- its ref is a bindable prop, where React forwards a ref, and its classes are as Timeline's.
-->
<!--
	@component
	What can be done about an event in a Timeline, such as buttons, at the end of its line. Below it, where the
	timeline is narrow.
-->
<script lang="ts">
	import type { TimelineActionsProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: TimelineActionsProps = $props();
</script>

<div bind:this={ref} {...rest} class={[className, 'TimelineItemActions']}>
	{@render children?.()}
</div>

<style>
	.TimelineItemActions {
		display: flex;
		align-items: center;
		align-self: flex-start;
		/* Match the badge wrapper height (32px in both default and condensed) so contents vertically center against the badge */
		min-height: var(--base-size-32);
		margin-inline-start: auto;
		padding-inline-start: var(--base-size-8);
		gap: var(--base-size-8);
		flex-shrink: 0;

		@container (width < 480px) {
			grid-area: actions;
			margin-top: var(--base-size-8);
			/* Align the wrapped actions with the body. */
			margin-inline-start: var(--timeline-missing-badge-space, 0);
			padding-inline-start: 0;
			justify-content: flex-start;
			flex-wrap: wrap;
			min-height: 0;
		}
	}
</style>
