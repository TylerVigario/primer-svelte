<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Button/LinkButton.tsx,
	in github.com/primer/react.

	It leaves out a component as `as`, and departs from Primer only as ButtonBase does.
-->
<!--
	@component
	A link that looks like a button, for going to another page.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement } from '../Link/types.js';
	import ButtonBase from './ButtonBase.svelte';
	import type { ButtonBaseProps, LinkButtonProps } from './types.js';

	let { as, ref = $bindable(), ...rest }: LinkButtonProps<As> = $props();
</script>

<ButtonBase
	as={(as ?? 'a') as string}
	data-component="LinkButton"
	{...rest as unknown as Omit<ButtonBaseProps, 'as' | 'ref'>}
	bind:ref={
		() => ref as HTMLElement | null | undefined, (drawn) => (ref = drawn as LinkElement<As>)
	}
/>
