<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBarIconButton in
	packages/react/src/ActionBar/ActionBar.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- while it is disabled, a click doesn't submit its form or follow its link (primer/react issue 9657).
	- it has its name in the menu where `aria-labelledby` gives it. Primer's has none there (issue 9651).
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	An IconButton in an ActionBar.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import IconButton from '../Button/IconButton.svelte';
	import type { IconButtonProps } from '../Button/types.js';
	import ActionBarMenuItem from './ActionBarMenuItem.svelte';
	import type { ActionBarIconButtonProps } from './types.js';
	import { useActionBarItem } from './useActionBarItem.svelte.js';

	let { ref = $bindable(), ...rest }: ActionBarIconButtonProps<As> = $props();

	// As a plain IconButton's, whose handlers are of one element.
	const { disabled, onclick, ...own } = $derived(rest as unknown as Omit<IconButtonProps, 'ref'>);

	const item = useActionBarItem('ActionBar.IconButton', inMenu);

	const textOf = (ids: string) =>
		ids
			.split(/\s+/)
			.map((id) => document.getElementById(id)?.textContent)
			.join(' ');

	type ButtonClick = MouseEvent & { currentTarget: EventTarget & HTMLButtonElement };
	const getRef = () => ref as HTMLButtonElement | null | undefined;
	const setRef = (drawn: HTMLButtonElement | null | undefined) => (ref = drawn as typeof ref);
</script>

{#snippet inMenu()}
	<ActionBarMenuItem button={item.element} props={{ ...own, disabled, onclick }} visual={own.icon}>
		{own['aria-labelledby'] ? textOf(own['aria-labelledby']) : own['aria-label']}
	</ActionBarMenuItem>
{/snippet}

<IconButton
	size={item.bar.size}
	{...own as IconButtonProps}
	{...disabled ? { 'aria-disabled': true } : {}}
	{...item.attributes}
	variant="invisible"
	onclick={(event: ButtonClick) => {
		if (disabled) event.preventDefault();
		else onclick?.(event);
	}}
	bind:ref={getRef, setRef}
/>
