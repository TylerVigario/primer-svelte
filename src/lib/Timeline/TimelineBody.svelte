<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineBody in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- a word that is longer than its line is broken. In Primer's, it runs on behind the actions (primer/react
	  issue 9644).
	- its ref is a bindable prop, where React forwards a ref, and its classes are as Timeline's.
-->
<!--
	@component
	What an event in a Timeline says.
-->
<script lang="ts">
	import type { TimelineBodyProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: TimelineBodyProps = $props();
</script>

<div bind:this={ref} {...rest} class={[className, 'TimelineBody']}>{@render children?.()}</div>

<style>
	.TimelineBody {
		min-width: 0;
		max-width: 100%;
		margin-top: calc(var(--base-size-4) + 1px);
		margin-inline-start: var(--timeline-missing-badge-space, 0);
		font-size: var(--text-body-size-medium);
		color: var(--fgColor-muted);
		flex: auto;
		overflow-wrap: break-word;

		@container (width < 480px) {
			grid-area: body;
		}
	}
</style>
