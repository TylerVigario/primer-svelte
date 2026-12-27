<!--
	Words in one of the three components, or in none once it is not `shown`. A `mark` is an
	element beside them, and what is `given` are the component's props.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import Announce from './Announce.svelte';
	import AriaAlert from './AriaAlert.svelte';
	import AriaStatus from './AriaStatus.svelte';
	import type { AnnounceProps } from './types.js';

	let {
		kind = 'Announce',
		words,
		mark,
		shown = true,
		given = {}
	}: {
		kind?: 'Announce' | 'AriaAlert' | 'AriaStatus';
		words?: string | string[];
		mark?: string;
		shown?: boolean;
		given?: Omit<AnnounceProps, 'as'> & { as?: 'div' | 'span' };
	} = $props();

	const kinds: Record<typeof kind, Component<AnnounceProps>> = { Announce, AriaAlert, AriaStatus };
	const Kind = $derived(kinds[kind]);
</script>

{#each Array.isArray(words) ? words : [words] as text, index (index)}
	{#if shown}
		<Kind data-testid="container" {...given as AnnounceProps}>
			{text}{#if mark !== undefined}<span>{mark}</span>{/if}
		</Kind>
	{/if}
{/each}
