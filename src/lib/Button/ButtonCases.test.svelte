<!--
	Test page: a button as a case has it, with the parts that are named, and `given`, props over the
	case's.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { ButtonCase, Visual } from '../../testing/ButtonMarkup.js';
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import KeybindingHint from '../KeybindingHint/KeybindingHint.svelte';
	import SearchIcon from '../octicons/__generated__/SearchIcon.svelte';
	import Button from './Button.svelte';
	import IconButton from './IconButton.svelte';
	import LinkButton from './LinkButton.svelte';

	let {
		link,
		alone,
		own,
		text,
		leading,
		trailing,
		action,
		given
	}: ButtonCase & { given?: Record<string, unknown> } = $props();

	// Its own type goes, as a case may be of any element.
	const Any = $derived(
		(alone ? IconButton : link ? LinkButton : Button) as unknown as AnyComponent
	);

	const visuals: Record<Visual, Snippet> = { icon, label, keys };
</script>

{#snippet icon()}<SearchIcon />{/snippet}
{#snippet label()}<CounterLabel>7</CounterLabel>{/snippet}
{#snippet keys()}<KeybindingHint keys="K" />{/snippet}
{#snippet words()}{text}{/snippet}

<Any
	{...own}
	{...alone && { icon: visuals[alone] }}
	leadingVisual={leading && visuals[leading]}
	trailingVisual={trailing && visuals[trailing]}
	trailingAction={action && visuals[action]}
	{...given}
	children={text === undefined ? undefined : words}
/>
