<!--
	Test page: a group as a case has it, with `given`, props over the case's, and without the buttons
	whose places are in `without`.
-->
<script lang="ts">
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { GroupCase } from '../../testing/ButtonGroupMarkup.js';
	import ButtonCases from '../Button/ButtonCases.test.svelte';
	import { Tooltip } from '../Tooltip/index.js';
	import ButtonGroup from './ButtonGroup.svelte';

	let {
		own,
		items,
		given,
		without = []
	}: GroupCase & { given?: Record<string, unknown>; without?: number[] } = $props();

	// Its own type goes, as a case may be of any element.
	const Any = ButtonGroup as unknown as AnyComponent;
</script>

<Any {...own} {...given}>
	{#each items as { tip, ...item }, index (index)}
		{#if without.includes(index)}{:else if tip}
			<Tooltip text={tip}>
				{#snippet children(trigger)}<ButtonCases {...item} given={trigger} />{/snippet}
			</Tooltip>
		{:else}
			<ButtonCases {...item} />
		{/if}
	{/each}
</Any>
