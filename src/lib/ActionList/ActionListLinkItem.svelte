<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/LinkItem.tsx, in github.com/primer/react, as said in
	ActionListItemBase.svelte.
-->
<!--
	@component
	An item of an ActionList that is a link.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import ActionListItemBase from './ActionListItemBase.svelte';
	import type { ActionListItemBaseProps, ActionListLinkItemProps } from './types.js';

	let { as, ref = $bindable(), ...rest }: ActionListLinkItemProps<As> = $props();

	const getRef = () => ref as HTMLElement | null | undefined;
	const setRef = (drawn: HTMLElement | null | undefined) => (ref = drawn as typeof ref);
</script>

<ActionListItemBase
	{...rest as unknown as Omit<ActionListItemBaseProps, 'ref'>}
	link={(as ?? 'a') as string}
	bind:ref={getRef, setRef}
/>
