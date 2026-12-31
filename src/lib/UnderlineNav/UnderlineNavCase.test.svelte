<!--
	Test page: an UnderlineNav as a case has it, in a box of its width.
-->
<script lang="ts">
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { UnderlineCase } from '../../testing/UnderlineNavMarkup.js';
	import { SearchIcon } from '../octicons/index.js';
	import { UnderlineNav } from './index.js';

	let {
		own,
		items,
		width = 800,
		ref = $bindable()
	}: UnderlineCase & { ref?: HTMLElement | null } = $props();

	// Their own types go, as a case may be of any props.
	const Any = UnderlineNav as unknown as AnyComponent;
	const Item = UnderlineNav.Item as unknown as AnyComponent;
</script>

{#snippet icon()}<SearchIcon />{/snippet}

<div style:width="{width}px">
	<Any aria-label="Repository" {...own} bind:ref>
		{#each items as { text, icon: hasIcon, own: its } (text)}
			<Item leadingVisual={hasIcon ? icon : undefined} {...its}>{text}</Item>
		{/each}
	</Any>
</div>
