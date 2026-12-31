<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): GroupExpand in
	packages/react/src/NavList/NavList.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- the focus goes to the first of the items it has just shown. Primer's goes to the second of them where
	  the items don't divide evenly by the pages (primer/react issue 9563), and is lost where the first is
	  inactive (issue 9564).
	- each press shows at least one item, and its button goes once all are shown. Primer's can show none,
	  where there are more pages than items (issue 9565).
	- the trailing visual of an item can be text, as Primer's types say. Primer's draws an element of that
	  name, and throws where there can't be one, such as for a count (issue 9566).
	- `renderItem` has nothing to pass on for the focus to find its item.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	Items of a NavList.Group that are shown at the press of a button, all at once or some at a time.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import ActionListItem from '../ActionList/ActionListItem.svelte';
	import ActionListLeadingVisual from '../ActionList/ActionListLeadingVisual.svelte';
	import ActionListTrailingAction from '../ActionList/ActionListTrailingAction.svelte';
	import ActionListTrailingVisual from '../ActionList/ActionListTrailingVisual.svelte';
	import { PlusIcon } from '../octicons/index.js';
	import NavListItem from './NavListItem.svelte';
	import type { NavListGroupExpandProps, NavListGroupItem } from './types.js';

	let {
		label = 'Show more',
		pages = 0,
		items,
		renderItem,
		ref = $bindable(),
		...rest
	}: NavListGroupExpandProps = $props();

	let page = $state(0);

	const perPage = $derived(pages > 0 ? Math.max(items.length / pages, 1) : items.length);
	const shown = $derived(Math.min(Math.ceil(perPage * page), items.length));

	async function showMore() {
		const row = ref?.closest('li');
		const list = row?.parentElement;
		const last = row?.previousElementSibling;
		page += 1;
		await tick();
		const first = last ? last.nextElementSibling : list?.firstElementChild;
		first?.querySelector<HTMLElement>('a[href], button, [tabindex]')?.focus();
	}
</script>

{#snippet drawnAction({
	icon: ActionIcon,
	...own
}: NonNullable<NavListGroupItem['trailingAction']>)}
	{#snippet icon()}{#if ActionIcon}<ActionIcon />{/if}{/snippet}
	<!-- Plain attributes to it, whose own types ask which element they are for. -->
	<ActionListTrailingAction
		label={own.label}
		{...own as object}
		icon={ActionIcon ? icon : undefined}
	/>
{/snippet}

{#snippet drawn({
	text,
	leadingVisual: Leading,
	trailingVisual: Trailing,
	trailingAction,
	...item
}: NavListGroupItem)}
	{#snippet leadingVisual()}
		<ActionListLeadingVisual>
			{#if Leading}<Leading />{/if}
		</ActionListLeadingVisual>
	{/snippet}
	{#snippet trailingVisual()}
		<ActionListTrailingVisual>
			{#if typeof Trailing === 'string'}{Trailing}{:else if Trailing}<Trailing />{/if}
		</ActionListTrailingVisual>
	{/snippet}
	{#snippet action()}{@render drawnAction(trailingAction!)}{/snippet}
	<NavListItem
		{...item}
		leadingVisual={Leading ? leadingVisual : undefined}
		trailingVisual={Trailing ? trailingVisual : undefined}
		trailingAction={trailingAction ? action : undefined}
	>
		{text}
	</NavListItem>
{/snippet}

{#each items.slice(0, shown) as item, index (index)}
	{@render (renderItem ?? drawn)(item)}
{/each}

{#if shown < items.length}
	<ActionListItem aria-expanded="false" {...rest} onSelect={showMore} bind:ref>
		{label}
		{#snippet trailingVisual()}
			<ActionListTrailingVisual><PlusIcon /></ActionListTrailingVisual>
		{/snippet}
	</ActionListItem>
{/if}
