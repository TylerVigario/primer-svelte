<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the `dropdown` variant in
	packages/react/src/SegmentedControl/SegmentedControl.tsx, with its rules in SegmentedControl.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- a disabled segment can't be selected in it. Primer's can (primer/react issue 9606).
	- a segment has its count in it (issue 9607), and typing its first letter moves the focus to it (issue
	  9608).
	- its button is as small as the segments of a `small` control (issue 9609), and is named by the control's
	  `aria-labelledby` too, as by its `aria-label` (issue 9610).
-->
<!--
	@component
	The menu that a SegmentedControl's segments are in where its variant is `dropdown`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { setInMenu, type Segment, type SegmentedControlPart } from './SegmentedControlContext.js';

	let {
		parts,
		selected,
		action,
		label,
		labelledBy,
		size,
		open = $bindable(),
		button = $bindable()
	}: {
		parts: readonly SegmentedControlPart[];
		selected: Segment | undefined;
		action: Snippet | undefined;
		/** The control's `aria-label`. */
		label: string | undefined;
		/** The control's `aria-labelledby`. */
		labelledBy: string | undefined;
		size: 'small' | 'medium' | undefined;
		open: boolean;
		/** The button that opens it. */
		button: HTMLButtonElement | null | undefined;
	} = $props();

	setInMenu();

	const uid = $props.id();
	const selectedId = `${uid}-selected`;
	const nameId = `${uid}-name`;
</script>

<ActionMenu bind:open>
	<!-- The label is a backup for a control without a visible one, whose id is its `aria-labelledby`. -->
	<ActionMenu.Button
		bind:ref={button}
		{size}
		leadingVisual={selected?.visual}
		aria-labelledby={labelledBy ? `${selectedId} ${labelledBy}` : label ? nameId : undefined}
	>
		<!-- All of the name in one, as there would be a space before the comma otherwise. -->
		<span id={selectedId}>{@render selected?.label?.()}</span>
		{#if label && !labelledBy}
			<!-- prettier-ignore -->
			<VisuallyHidden id={nameId}>{@render selected?.label?.()}{selected ? `, ${label}` : label}</VisuallyHidden>
		{/if}
	</ActionMenu.Button>
	<ActionMenu.Overlay aria-labelledby={labelledBy}>
		<ActionList selectionVariant="single">
			{#each parts as part (part)}
				{#if part.kind === 'divider'}
					<ActionList.Divider class={part.class} style={part.style} />
				{:else}
					{#snippet count()}
						<ActionList.TrailingVisual>
							<CounterLabel>{part.count}</CounterLabel>
						</ActionList.TrailingVisual>
					{/snippet}
					<ActionList.Item
						selected={part === selected}
						disabled={part.isDisabled}
						onSelect={part.choose}
						trailingVisual={part.count === undefined ? undefined : count}
					>
						{@render part.visual?.()}
						{@render part.label?.()}
					</ActionList.Item>
				{/if}
			{/each}
			{@render action?.()}
		</ActionList>
	</ActionMenu.Overlay>
</ActionMenu>
