<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBarButton in
	packages/react/src/ActionBar/ActionBar.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- while it is disabled, a click doesn't submit its form or follow its link (primer/react issue 9657).
	- it has its leading visual in the menu too, as Primer's documentation says. Primer's has none there (issue
	  9650), nor the name that its `aria-label` gives it.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	A Button in an ActionBar, for an action that needs its name beside or in place of an icon.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import Button from '../Button/Button.svelte';
	import type { ButtonProps } from '../Button/types.js';
	import ActionBarMenuItem from './ActionBarMenuItem.svelte';
	import type { ActionBarButtonProps } from './types.js';
	import { useActionBarItem } from './useActionBarItem.svelte.js';

	let { ref = $bindable(), ...rest }: ActionBarButtonProps<As> = $props();

	// As a plain Button's, whose handlers are of one element.
	const { disabled, onclick, ...own } = $derived(rest as unknown as Omit<ButtonProps, 'ref'>);

	const item = useActionBarItem('ActionBar.Button', inMenu);

	type ButtonClick = MouseEvent & { currentTarget: EventTarget & HTMLButtonElement };
	const getRef = () => ref as HTMLButtonElement | null | undefined;
	const setRef = (drawn: HTMLButtonElement | null | undefined) => (ref = drawn as typeof ref);
</script>

{#snippet inMenu()}
	<ActionBarMenuItem
		button={item.element}
		props={{ ...own, disabled, onclick }}
		visual={own.leadingVisual}
		aria-label={own['aria-label']}
		aria-labelledby={own['aria-labelledby']}
	>
		{@render own.children?.()}
	</ActionBarMenuItem>
{/snippet}

<Button
	size={item.bar.size}
	{...own}
	{...disabled ? { 'aria-disabled': true } : {}}
	{...item.attributes}
	variant="invisible"
	onclick={(event: ButtonClick) => {
		if (disabled) event.preventDefault();
		else onclick?.(event);
	}}
	bind:ref={getRef, setRef}
/>
