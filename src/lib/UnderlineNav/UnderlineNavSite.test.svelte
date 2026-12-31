<!--
	Test page: an UnderlineNav in a box whose width can change, with some of its items drawn by a component of
	the page's own. `current` is the text of the current one.
-->
<script lang="ts">
	import { UnderlineNav } from './index.js';
	import type { UnderlineNavItemProps, UnderlineNavProps } from './types.js';
	import UnderlineNavOwnItems from './UnderlineNavOwnItems.test.svelte';

	let {
		width = 800,
		first = [],
		own = [],
		last = [],
		current,
		itemProps,
		...rest
	}: Partial<UnderlineNavProps> & {
		width?: number;
		first?: string[];
		/** The items that the page's own component draws, between the others. */
		own?: string[];
		last?: string[];
		current?: string;
		itemProps?: UnderlineNavItemProps;
	} = $props();
</script>

{#snippet item(text: string)}
	<UnderlineNav.Item
		href="#{text}"
		style="width: 100px;"
		aria-current={text === current ? 'page' : undefined}
		{...itemProps}
	>
		{text}
	</UnderlineNav.Item>
{/snippet}

<div style:width="{width}px">
	<UnderlineNav aria-label="Repository" {...rest}>
		{#each first as text (text)}{@render item(text)}{/each}
		<UnderlineNavOwnItems texts={own} {item} />
		{#each last as text (text)}{@render item(text)}{/each}
	</UnderlineNav>
</div>
