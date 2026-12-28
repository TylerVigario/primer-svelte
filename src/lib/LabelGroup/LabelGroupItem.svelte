<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the element that
	packages/react/src/LabelGroup/LabelGroup.tsx draws around each of its children, and its rules in
	LabelGroup.module.css, in github.com/primer/react.

	It leaves out the data-index attribute, which Primer's finds its children by.

	It departs from Primer in that:
	- it is a part of its own, which an app draws around each label. Primer's LabelGroup wraps its
	  children itself, which a Svelte component can't.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	One of the labels in a LabelGroup.
-->
<script lang="ts">
	import { getLabelGroupContext } from './LabelGroupContext.js';
	import type { LabelGroupItemProps } from './types.js';

	let { children }: LabelGroupItemProps = $props();

	const group = getLabelGroupContext();
	const place = group.claimPlace();
	let item = $state.raw<Element | null>();
</script>

{#if group.wrapper}
	<svelte:element
		this={group.wrapper}
		bind:this={item}
		class={{
			ItemWrapper: group.truncates,
			'ItemWrapper--hidden': group.isHidden(item, place)
		}}
	>
		{@render children?.()}
	</svelte:element>
{:else}
	{@render children?.()}
{/if}

<style>
	.ItemWrapper {
		display: flex;
		align-items: center;
		/* This min-height matches the height of the expand/collapse button.
		Without it, the labels/tokens will do a slight layout shift when expanded.
		This is because the height of the first row will match the token sizes,
		but the height of the second row will be the height of the collapse button. */
		min-height: 28px;
	}

	.ItemWrapper--hidden {
		order: 9999;
		pointer-events: none;
		visibility: hidden;
	}
</style>
