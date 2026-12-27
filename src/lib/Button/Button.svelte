<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Button/Button.tsx, in
	github.com/primer/react.

	It leaves out a component as `as`, and departs from Primer only as ButtonBase does.
-->
<!--
	@component
	A button, for an action on the page. It can have an icon before or after its text, a count, and a
	spinner while what it does is under way. A LinkButton goes to another page.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement } from '../Link/types.js';
	import ButtonBase from './ButtonBase.svelte';
	import type { ButtonBaseProps, ButtonProps } from './types.js';

	let { as, ref = $bindable(), ...rest }: ButtonProps<As> = $props();
</script>

<ButtonBase
	as={(as ?? 'button') as string}
	type="button"
	{...rest as unknown as Omit<ButtonBaseProps, 'as' | 'ref'>}
	bind:ref={
		() => ref as HTMLElement | null | undefined, (drawn) => (ref = drawn as LinkElement<As>)
	}
/>
