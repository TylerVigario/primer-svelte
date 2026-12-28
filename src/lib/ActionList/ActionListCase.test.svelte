<!--
	Test page: a list as a case has it, with `given`, props over the list's, `each`, props over those of each of
	its items, and `inside`, what a component around it, such as a menu, tells it. A part's `html` is drawn in
	place of its text.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { GroupCase, ItemCase, ListCase, Part } from '../../testing/ActionListMarkup.js';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import { SearchIcon } from '../octicons/index.js';
	import {
		setActionListContainerContext,
		type ActionListContainerContext
	} from './ActionListContext.svelte.js';
	import { ActionList } from './index.js';

	let {
		own,
		heading,
		items,
		given,
		each,
		inside
	}: ListCase & {
		given?: Record<string, unknown>;
		each?: Record<string, unknown>;
		inside?: ActionListContainerContext;
	} = $props();

	const container = untrack(() => inside);
	if (container) setActionListContainerContext(container);

	// Their own types go, as a case may be of any props.
	const Any = ActionList as unknown as AnyComponent;
	const parts = ActionList as unknown as Record<string, AnyComponent>;
</script>

{#snippet part(Part: AnyComponent, { text, html, own: its }: Part)}
	<Part {...its}>
		{#if html}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- The markup is the test's own. -->
			{@html html}{:else if text === undefined}<SearchIcon />{:else}{text}{/if}
	</Part>
{/snippet}

{#snippet item(
	{ text, own: its, leading, description, trailing, action }: ItemCase,
	Item: AnyComponent
)}
	{#snippet leadingVisual()}{@render part(parts.LeadingVisual, leading!)}{/snippet}
	{#snippet described()}{@render part(parts.Description, description!)}{/snippet}
	{#snippet trailingVisual()}{@render part(parts.TrailingVisual, trailing!)}{/snippet}
	{#snippet trailingAction()}<parts.TrailingAction
			{...action!.own}
			icon={action!.icon ? actionIcon : undefined}
		/>{/snippet}
	<Item
		{...its}
		{...each}
		leadingVisual={leading && leadingVisual}
		description={description && described}
		trailingVisual={trailing && trailingVisual}
		trailingAction={action && trailingAction}
	>
		{text}
	</Item>
{/snippet}

{#snippet actionIcon()}<SearchIcon />{/snippet}
{#snippet listHeading()}{@render part(parts.Heading, heading!)}{/snippet}

<Any {...own} {...given} heading={heading && listHeading}>
	{#each items as entry, index (index)}
		{#if 'divider' in entry}
			<parts.Divider {...entry.divider} />
		{:else if 'group' in entry}
			{#snippet groupHeading()}{@render part(
					parts.GroupHeading,
					(entry as GroupCase).heading!
				)}{/snippet}
			<parts.Group {...entry.own} groupHeading={entry.heading && groupHeading}>
				{#each entry.group as one, index (index)}{@render item(
						one,
						one.link ? parts.LinkItem : parts.Item
					)}{/each}
			</parts.Group>
		{:else}
			{@render item(entry, entry.link ? parts.LinkItem : parts.Item)}
		{/if}
	{/each}
</Any>
