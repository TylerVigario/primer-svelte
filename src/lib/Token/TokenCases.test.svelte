<!--
	A Token as a spec asks for it: `token`, its props, `visual`, whether it has an icon before its
	text, `node`, whether its text is a snippet with a <b>, `bound`, told the element its ref gives, and
	`row`, told of a click on what holds the token.
-->
<script lang="ts">
	import type { AnyComponent, Ref } from '../../testing/AnyComponent.js';
	import GitBranchIcon from '../octicons/__generated__/GitBranchIcon.svelte';
	import type { TokenCase } from '../../testing/TokenMarkup.js';
	import Token from './Token.svelte';

	// Its own type goes, as a case may be of any element.
	const Any = Token as unknown as AnyComponent;

	let {
		token,
		visual,
		node,
		bound,
		row
	}: TokenCase & {
		bound?: (element: Ref) => void;
		row?: (event: MouseEvent) => void;
	} = $props();

	let ref = $state<Ref>();
	$effect(() => bound?.(ref));
</script>

{#snippet bold()}<b>node</b>{/snippet}

{#snippet icon()}<GitBranchIcon />{/snippet}

{#snippet drawn()}
	<Any
		leadingVisual={visual ? icon : undefined}
		{...token}
		text={node ? bold : token.text}
		bind:ref
	/>
{/snippet}

{#if row}
	<div role="presentation" onclick={row}>{@render drawn()}</div>
{:else}
	{@render drawn()}
{/if}
