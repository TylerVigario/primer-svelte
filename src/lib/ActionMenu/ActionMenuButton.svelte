<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): MenuButton in
	packages/react/src/ActionMenu/ActionMenu.tsx, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's menu finds it among its children.

	It departs from Primer only in that:
	- a component as `as` isn't taken, as in Button.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	The Button that opens an ActionMenu. An `onclick` or `onkeydown` of the app's runs first, and keeps the
	menu as it is by preventing the event's default.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import Button from '../Button/Button.svelte';
	import type { ButtonProps } from '../Button/types.js';
	import { TriangleDownIcon } from '../octicons/index.js';
	import ActionMenuAnchor from './ActionMenuAnchor.svelte';
	import type { ActionMenuAnchorAttributes, ActionMenuButtonProps } from './types.js';

	let { ref = $bindable(), ...rest }: ActionMenuButtonProps<As> = $props();

	// As a plain Button's, whose handlers are of one element.
	const own = $derived(rest as unknown as Omit<ButtonProps, 'ref'>);

	type ButtonEvent<Of extends Event> = Of & { currentTarget: EventTarget & HTMLButtonElement };

	const getRef = () => ref as HTMLButtonElement | null | undefined;
	const setRef = (drawn: HTMLButtonElement | null | undefined) => (ref = drawn as typeof ref);
</script>

{#snippet down()}<TriangleDownIcon />{/snippet}

<ActionMenuAnchor id={own.id ?? undefined}>
	{#snippet children(anchor: ActionMenuAnchorAttributes)}
		<Button
			data-component="ActionMenu.Button"
			trailingAction={down}
			{...own}
			{...anchor}
			onclick={(event: ButtonEvent<MouseEvent>) => {
				own.onclick?.(event);
				anchor.onclick(event);
			}}
			onkeydown={(event: ButtonEvent<KeyboardEvent>) => {
				own.onkeydown?.(event);
				anchor.onkeydown(event);
			}}
			bind:ref={getRef, setRef}
		/>
	{/snippet}
</ActionMenuAnchor>
