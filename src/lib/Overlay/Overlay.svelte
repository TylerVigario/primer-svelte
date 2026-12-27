<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Overlay/Overlay.tsx, in github.com/primer/react.

	It leaves out:
	- `preventOverflow`, which does nothing in Primer's. An overlay is never wider than the viewport.
	- what Primer has only for its own components: `_PrivateDisablePortal`, and an overlay placed with
	  CSS anchor positioning, which is behind a feature flag.

	It departs from Primer only in that:
	- its returnFocusRef, initialFocusRef and ignoreClickRefs are the elements themselves, where
	  React's refs hold them.
	- its ref is a bindable prop, where React forwards a ref.
	- it has what OverlayContent.svelte departs in.
-->
<!--
	@component
	A surface over the page, for what is there for a while, such as a menu or a dialog. It is open
	for as long as it is drawn, so draw it in an `if` block, and close it in `onEscape` and
	`onClickOutside`.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import Portal from '../Portal/Portal.svelte';
	import OverlayContent from './OverlayContent.svelte';
	import type { OverlayProps } from './types.js';

	let { portalContainerName, ref = $bindable(), ...rest }: OverlayProps<As> = $props();

	const content = $derived(rest as unknown as OverlayProps<As>);
</script>

<Portal containerName={portalContainerName}>
	<!-- Inside of the Portal, so that its effects run once it is on the page. -->
	<OverlayContent {...content} bind:ref />
</Portal>
