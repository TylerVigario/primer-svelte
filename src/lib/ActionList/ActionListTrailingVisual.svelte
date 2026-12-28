<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TrailingVisual in
	packages/react/src/ActionList/Visuals.tsx, in github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's item finds it among its
	children.

	It departs from Primer only in that, given its own id, it tells its item that id in the browser, so
	the item is named by it once the page hydrates. Primer's item points at an id that isn't drawn.
-->
<!--
	@component
	An icon, a count or similar, after an item's text. Given to the item as its `trailingVisual`. The item
	is named by its text, then by this.
-->
<script lang="ts">
	import { getItemContext, tellOwnId } from './ActionListContext.svelte.js';
	import ActionListVisual from './ActionListVisual.svelte';
	import type { ActionListVisualProps } from './types.js';

	let { class: className, id, ...rest }: ActionListVisualProps = $props();

	const item = getItemContext();
	tellOwnId(() => id, item.setOwnTrailingVisualId);
</script>

<ActionListVisual
	class={[className, 'TrailingVisual']}
	data-component="ActionList.TrailingVisual"
	id={id ?? item.trailingVisualId}
	{...rest}
/>
