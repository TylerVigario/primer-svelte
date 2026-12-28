<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): BannerSecondaryAction in
	packages/react/src/Banner/Banner.tsx, in github.com/primer/react.

	It leaves out a component as `as`, as Button does.

	Its Banner draws it twice, as Primer's does, as the order of the two actions is another where they are
	beside the text than below it. One of the two buttons is shown. It departs from Primer in that:
	- its ref is the button that is shown. Primer's is the second, which is hidden where the actions are beside
	  the text, and doesn't take the focus.
	- its id is on the button that is shown only. Primer's is on both.
	- the focus stays on it as the Banner gets wider or narrower. Primer's loses it as the other button is
	  shown.
-->
<!--
	@component
	Another thing to do about what a Banner says: a button, or a link with `as="a"`. Given to the Banner as its
	`secondaryAction`.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement } from '../Link/types.js';
	import BannerAction from './BannerAction.svelte';
	import type { BannerSecondaryActionProps } from './types.js';

	let { as, ref = $bindable(), ...rest }: BannerSecondaryActionProps<As> = $props();
</script>

<BannerAction
	variant="invisible"
	{...rest as object}
	part="SecondaryAction"
	{as}
	bind:ref={
		() => ref as HTMLElement | null | undefined, (drawn) => (ref = drawn as LinkElement<As>)
	}
/>
