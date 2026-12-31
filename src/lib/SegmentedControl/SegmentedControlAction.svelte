<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SegmentedControl/SegmentedControlAction.tsx, with its rules in
	SegmentedControl.module.css, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's control finds it among its children, and the
	data-component attribute of its item in the menu.

	It departs from Primer only in that its icon is a snippet, and its onClick is onclick, as Svelte names its
	handlers.
-->
<!--
	@component
	Something to do beside the segments of a SegmentedControl, such as adding a view. It is the last item of the
	menu where the segments are in one.
-->
<script lang="ts">
	import { ActionList } from '../ActionList/index.js';
	import IconButton from '../Button/IconButton.svelte';
	import { isInMenu } from './SegmentedControlContext.js';
	import type { SegmentedControlActionProps } from './types.js';

	let { label, icon, onclick, disabled, loading }: SegmentedControlActionProps = $props();

	const isItem = isInMenu();
</script>

{#if isItem}
	<ActionList.Divider />
	<ActionList.Item
		role="menuitem"
		{disabled}
		{loading}
		onSelect={(event: MouseEvent | KeyboardEvent) => {
			event.preventDefault();
			onclick?.();
		}}
	>
		{#snippet leadingVisual()}
			<ActionList.LeadingVisual>{@render icon()}</ActionList.LeadingVisual>
		{/snippet}
		{label}
	</ActionList.Item>
{:else}
	<div class="ActionItem" data-component="SegmentedControl.Action">
		<IconButton
			aria-label={label}
			class="ActionButton"
			{disabled}
			{icon}
			{loading}
			onclick={() => onclick?.()}
			variant="invisible"
		/>
	</div>
{/if}

<style>
	.ActionItem {
		display: flex;
		align-items: center;
		margin-inline-start: 0;
	}

	.ActionItem > :global(.ActionButton) {
		width: var(--segmented-control-action-size);
		height: var(--segmented-control-action-size);
		padding: 0;
	}
</style>
