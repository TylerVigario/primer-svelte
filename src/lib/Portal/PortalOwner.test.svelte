<!-- The owner of a Portal: it draws one while it has an item, binds an element in it, and sets a context. -->
<script lang="ts">
	import { setContext } from 'svelte';
	import Portal from './Portal.svelte';
	import PortalField from './PortalField.test.svelte';

	let {
		item,
		ondraw = () => {},
		ondestroy = () => {},
		onclick,
		told
	}: {
		item: { count: number } | null;
		ondraw?: (count: number) => void;
		ondestroy?: () => void;
		onclick?: () => void;
		told?: (element: Element | null | undefined) => void;
	} = $props();

	let element = $state<HTMLElement | null>();

	setContext('word', 'Item');

	$effect(() => told?.(element));
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div {onclick}>
	{#if item}
		<Portal>
			<p bind:this={element}><PortalField count={item.count} {ondraw} {ondestroy} /></p>
		</Portal>
	{/if}
</div>
