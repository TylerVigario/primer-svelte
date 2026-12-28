<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/Selection.tsx, in github.com/primer/react. Its styles, which follow the
	item's state, are in ActionListItemBase.svelte.

	It leaves out nothing.
-->
<!--
	@component
	What shows whether an item is selected: a check, a checkbox or a radio, which are only drawings.
-->
<script lang="ts">
	import { warning } from '../internal/utils/warning.js';
	import { CheckIcon } from '../octicons/index.js';
	import Radio from '../Radio/Radio.svelte';
	import {
		getGroupContext,
		getListContext,
		selectionVariantOf
	} from './ActionListContext.svelte.js';
	import ActionListVisual from './ActionListVisual.svelte';

	let { selected }: { selected: boolean | undefined } = $props();

	const list = getListContext();
	const group = getGroupContext();
	const selectionVariant = $derived(selectionVariantOf(list, group));

	$effect.pre(() => {
		warning(
			!selectionVariant && selected,
			'For Item to be selected, ActionList or ActionList.Group should have a selectionVariant defined.'
		);
	});
</script>

{#if selectionVariant}
	<ActionListVisual class="LeadingAction" data-component="ActionList.Selection">
		{#if selectionVariant === 'radio'}
			<!-- This is just a way to get the visuals from Radio, but it should be ignored in terms of accessibility -->
			<Radio value="unused" checked={selected} aria-hidden tabindex={-1} />
		{:else if selectionVariant === 'single' || list.role === 'menu'}
			<CheckIcon class="SingleSelectCheckmark" />
		{:else}
			<div class="MultiSelectCheckbox"></div>
		{/if}
	</ActionListVisual>
{/if}
