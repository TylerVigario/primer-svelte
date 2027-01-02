<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBarGroup in
	packages/react/src/ActionBar/ActionBar.tsx and its styles in ActionBar.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- it takes any attribute. Primer's drops all of them.
	- its ref is a bindable prop, where React forwards a ref. With a callback ref, Primer's is neither in the bar
	  nor in the menu once there is no room for it (primer/react issue 9661).
	- its class is Group, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Buttons of an ActionBar that belong together. They go into its menu all at once.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { inPageOrder } from '../internal/hooks/useClippedItems.svelte.js';
	import { setActionBarContext } from './ActionBarContext.js';
	import type { ActionBarGroupProps } from './types.js';
	import { useActionBarItem } from './useActionBarItem.svelte.js';

	let { children, class: className, ref = $bindable(), ...rest }: ActionBarGroupProps = $props();

	const group = useActionBarItem('ActionBar.Group', inMenu);
	const { bar } = group;
	const items = new SvelteMap<Element, Snippet>();

	setActionBarContext({
		get size() {
			return bar.size;
		},
		add(element, itsInMenu) {
			items.set(element, itsInMenu);
			return () => items.delete(element);
		},
		isOverflowing: () => group.isOverflowing,
		focusMoreButton: bar.focusMoreButton
	});
</script>

{#snippet inMenu()}
	{#each inPageOrder(items.keys()) as element (element)}{@render items.get(element)?.()}{/each}
{/snippet}

<div
	bind:this={ref}
	{...rest}
	class={[className, 'Group']}
	data-component="ActionBar.Group"
	{...group.attributes}
>
	{@render children?.()}
</div>

<style>
	.Group {
		display: flex;
		gap: inherit;
	}
</style>
