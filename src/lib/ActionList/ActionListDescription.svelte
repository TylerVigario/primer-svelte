<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/Description.tsx, and .Description in ActionList.module.css, in
	github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's item finds it among its
	children.

	It departs from Primer in that:
	- it notices that it comes to be cut short, or no longer is, as its width or its text changes.
	  Primer's does only as its text does, so its item can have no tooltip for a text that is cut.
	- its variant is on it, as data-variant, for its item's stylesheet to ask about, as a Svelte component
	  can't read a part's props. Primer has it on what holds the item's text and this.
	- its id is the same whatever its variant.
	- its class is Description, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Secondary text about an item, which it describes. Given to the item as its `description`.
-->
<script lang="ts">
	import Truncate from '../Truncate/Truncate.svelte';
	import { getItemContext } from './ActionListContext.svelte.js';
	import type { ActionListDescriptionProps } from './types.js';

	let {
		variant = 'inline',
		class: className,
		truncate = false,
		style,
		children
	}: ActionListDescriptionProps = $props();

	const item = getItemContext();

	let truncated = $state.raw<HTMLDivElement | null>();
	let text = $state('');

	$effect(() => {
		if (!truncated) return;
		const drawn = truncated;
		const measure = () => {
			text = drawn.textContent;
			item.setCutText?.(drawn.scrollWidth > drawn.clientWidth ? text : undefined);
		};
		text = drawn.textContent;
		// It reports a size as it starts, too.
		const sizes = new ResizeObserver(measure);
		sizes.observe(drawn);
		const changes = new MutationObserver(measure);
		changes.observe(drawn, { characterData: true, childList: true, subtree: true });
		return () => {
			sizes.disconnect();
			changes.disconnect();
			item.setCutText?.(undefined);
		};
	});

	const attributes = $derived({
		id: item.descriptionId,
		class: [className, 'Description'],
		style,
		'data-component': 'ActionList.Description',
		'data-variant': variant
	});
</script>

{#if variant === 'block' || !truncate}
	<span {...attributes}>{@render children?.()}</span>
{:else}
	<!-- An item with a tooltip has no need of a title, which only the pointer shows. -->
	<Truncate
		bind:ref={truncated}
		{...attributes}
		title={item.hasTooltip ? '' : text}
		inline
		maxWidth="100%"
		{children}
	/>
{/if}

<style>
	.Description,
	:global(.Truncate.Description) {
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-normal);
		line-height: 16px;
		color: var(--fgColor-muted);
	}
</style>
