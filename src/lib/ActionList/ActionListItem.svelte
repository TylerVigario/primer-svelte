<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/ActionList/Item.tsx, in
	github.com/primer/react, as said in ActionListItemBase.svelte.
-->
<!--
	@component
	Something to do or to choose in an ActionList.

	```svelte
	<ActionList.Item onSelect={rename}>
		{#snippet leadingVisual()}<ActionList.LeadingVisual><PencilIcon /></ActionList.LeadingVisual>{/snippet}
		Rename
	</ActionList.Item>
	```
-->
<script lang="ts">
	import ActionListItemBase from './ActionListItemBase.svelte';
	import type { ActionListItemBaseProps, ActionListItemProps } from './types.js';

	let { ref = $bindable(), ...rest }: ActionListItemProps = $props();
</script>

<ActionListItemBase {...rest as Omit<ActionListItemBaseProps, 'ref'>} bind:ref />
