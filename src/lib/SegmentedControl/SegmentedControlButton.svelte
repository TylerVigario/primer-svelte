<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SegmentedControl/SegmentedControlButton.tsx, with its rules in
	SegmentedControl.module.css, in github.com/primer/react.

	It leaves out `leadingIcon`, which Primer has deprecated for `leadingVisual`, and what
	SegmentedControlSegment.svelte does.

	It departs from Primer as SegmentedControlSegment does, and in that:
	- its label is drawn a second time, hidden, to keep room for it in bold. Primer's has a copy of its text in
	  an attribute, which a Svelte component can't read before it is drawn.
	- it keeps its name where the `hideLabels` variant hides its label. Primer's has none there (primer/react
	  issue 9604).
	- its leading visual is on the right in right-to-left text, with room between it and the label (issue 9619),
	  and is in the middle where the label is hidden (issue 9605).
	- its leading visual is a snippet.
-->
<!--
	@component
	A segment with a label.
-->
<script lang="ts">
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import SegmentedControlSegment from './SegmentedControlSegment.svelte';
	import type { SegmentedControlButtonProps } from './types.js';

	let { children, leadingVisual, count, ...rest }: SegmentedControlButtonProps = $props();
</script>

{#snippet content()}
	{#if leadingVisual}
		<div class="LeadingIcon">{@render leadingVisual()}</div>
	{/if}
	<!-- prettier-ignore -->
	<div class="Text segmentedControl-text">{@render children?.()}<span class="BoldCopy" aria-hidden="true">{@render children?.()}</span></div>
	{#if count !== undefined}
		<span class="Counter"><CounterLabel>{count}</CounterLabel></span>
	{/if}
{/snippet}

<SegmentedControlSegment
	{...rest}
	data-component="SegmentedControl.Button"
	{content}
	label={children}
	visual={leadingVisual}
	{count}
/>

<style>
	/* a visibly hidden copy of the label in bold, reserving room for when it is */
	.BoldCopy {
		display: block;
		height: 0;
		overflow: hidden;
		font-weight: var(--base-text-weight-semibold);
		pointer-events: none;
		visibility: hidden;
		-webkit-user-select: none;
		user-select: none;
	}

	.LeadingIcon {
		margin-inline-end: var(--segmented-control-visual-gap);
	}

	.Counter {
		margin-inline-start: var(--base-size-8);
		display: flex;
		align-items: center;
	}
</style>
