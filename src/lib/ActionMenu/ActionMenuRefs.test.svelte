<!-- Test page: a menu whose elements are bound, drawn while `shown`, and told of each time they change. -->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from './index.js';

	let {
		told,
		shown = true,
		as
	}: {
		told: (refs: Record<string, Element | null | undefined>) => void;
		shown?: boolean;
		as?: keyof SvelteHTMLElements;
	} = $props();

	let anchor = $state<HTMLElement | null>();
	let button = $state<HTMLElement | null>();
	let overlay = $state<HTMLDivElement | null>();

	$effect(() => told({ anchor, button, overlay }));
</script>

{#if shown}
	<ActionMenu bind:anchorRef={anchor}>
		<ActionMenu.Button {as} bind:ref={button}>Edit</ActionMenu.Button>
		<ActionMenu.Overlay bind:ref={overlay}>
			<ActionList><ActionList.Item>Cut</ActionList.Item></ActionList>
		</ActionMenu.Overlay>
	</ActionMenu>
{/if}
