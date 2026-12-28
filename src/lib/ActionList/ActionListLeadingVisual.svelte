<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): LeadingVisual in
	packages/react/src/ActionList/Visuals.tsx, in github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's item finds it among its
	children.
-->
<!--
	@component
	An icon, or similar, before an item's text. Given to the item as its `leadingVisual`.
-->
<script lang="ts">
	import ActionListVisual from './ActionListVisual.svelte';
	import type { ActionListVisualProps } from './types.js';

	let { class: className, ...rest }: ActionListVisualProps = $props();
</script>

<ActionListVisual
	class={[className, 'LeadingVisual']}
	data-component="ActionList.LeadingVisual"
	{...rest}
/>
