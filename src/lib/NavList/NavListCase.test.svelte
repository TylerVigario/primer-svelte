<!--
	Test page: a NavList as a case has it, with `inside`, what a component around it, such as a menu, tells a
	list. A part's `html` is drawn in place of its text.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Part } from '../../testing/ActionListMarkup.js';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type {
		ExpandCase,
		NavCase,
		NavGroupCase,
		NavItemCase
	} from '../../testing/NavListMarkup.js';
	import {
		setActionListContainerContext,
		type ActionListContainerContext
	} from '../ActionList/ActionListContext.svelte.js';
	import { SearchIcon } from '../octicons/index.js';
	import { NavList } from './index.js';
	import type { NavListGroupItem } from './types.js';

	let { own, heading, items, inside }: NavCase & { inside?: ActionListContainerContext } = $props();

	const container = untrack(() => inside);
	if (container) setActionListContainerContext(container);

	// Their own types go, as a case may be of any props.
	const Any = NavList as unknown as AnyComponent;
	const parts = NavList as unknown as Record<string, AnyComponent>;

	const withIcons = ({ expand }: ExpandCase): NavListGroupItem[] =>
		expand.map(({ text, leading, trailing, action, own: its }) => ({
			...its,
			text,
			leadingVisual: leading ? SearchIcon : undefined,
			trailingVisual: trailing ? SearchIcon : undefined,
			trailingAction: action && {
				...(action.own as { label: string }),
				icon: action.icon ? SearchIcon : undefined
			}
		}));
</script>

{#snippet part(Part: AnyComponent, { text, html, own: its }: Part)}
	<Part {...its}>
		{#if html}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- The markup is the test's own. -->
			{@html html}{:else if text === undefined}<SearchIcon />{:else}{text}{/if}
	</Part>
{/snippet}

{#snippet icon()}<SearchIcon />{/snippet}

{#snippet item({ text, own: its, leading, description, trailing, action, sub }: NavItemCase)}
	{#snippet leadingVisual()}{@render part(parts.LeadingVisual, leading!)}{/snippet}
	{#snippet described()}{@render part(parts.Description, description!)}{/snippet}
	{#snippet trailingVisual()}{@render part(parts.TrailingVisual, trailing!)}{/snippet}
	{#snippet trailingAction()}<parts.TrailingAction
			{...action!.own}
			icon={action!.icon ? icon : undefined}
		/>{/snippet}
	{#snippet subNav()}<parts.SubNav>
			{#each sub! as one, index (index)}{@render item(one)}{/each}
		</parts.SubNav>{/snippet}
	<parts.Item
		{...its}
		leadingVisual={leading && leadingVisual}
		description={description && described}
		trailingVisual={trailing && trailingVisual}
		trailingAction={action && trailingAction}
		subNav={sub && subNav}
	>
		{text}
	</parts.Item>
{/snippet}

{#snippet itemOrMore(entry: NavItemCase | ExpandCase)}
	{#if 'expand' in entry}
		<parts.GroupExpand {...entry.own} items={withIcons(entry)} />
	{:else}
		{@render item(entry)}
	{/if}
{/snippet}

{#snippet listHeading()}{@render part(parts.Heading, heading!)}{/snippet}

<Any {...own} heading={heading && listHeading}>
	{#each items as entry, index (index)}
		{#if 'divider' in entry}
			<parts.Divider {...entry.divider} />
		{:else if 'group' in entry}
			{#snippet groupHeading()}{@render part(
					parts.GroupHeading,
					(entry as NavGroupCase).heading!
				)}{/snippet}
			<parts.Group {...entry.own} groupHeading={entry.heading && groupHeading}>
				{#each entry.group as one, index (index)}{@render itemOrMore(one)}{/each}
			</parts.Group>
		{:else}
			{@render itemOrMore(entry)}
		{/if}
	{/each}
</Any>
