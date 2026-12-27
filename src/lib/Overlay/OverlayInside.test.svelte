<!-- An Overlay drawn in a container that is inside another one. -->
<script lang="ts">
	import type { OverlayCase } from '../../testing/OverlayMarkup.js';
	import { registerPortalRoot } from '../Portal/portalRoot.js';
	import Overlay from './Overlay.svelte';

	let { outer, inner }: { outer: OverlayCase; inner: OverlayCase } = $props();

	let registered = $state(false);
	const ignore = () => {};
	const shared = { returnFocusRef: undefined, onEscape: ignore, onClickOutside: ignore };
</script>

<Overlay {...shared} {...outer} id="outer">
	<div
		{@attach (element: HTMLElement) => {
			registerPortalRoot(element, 'inside');
			registered = true;
		}}
	></div>
</Overlay>
{#if registered}
	<Overlay {...shared} {...inner} id="inner" portalContainerName="inside">Hello</Overlay>
{/if}
