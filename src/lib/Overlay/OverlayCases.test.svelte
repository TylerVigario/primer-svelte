<!-- An open Overlay with the props of a case, around "Hello" or a box of a size. -->
<script lang="ts">
	import type { OverlayCase } from '../../testing/OverlayMarkup.js';
	import Overlay from './Overlay.svelte';

	interface Props {
		overlay?: OverlayCase;
		size?: [width: number, height: number];
		/** Told of the element drawn, and of null once it goes. */
		told?: (element: Element | null | undefined) => void;
	}

	let { overlay = {}, size, told }: Props = $props();

	const ignore = () => {};
	let ref = $state.raw<Element | null>();
	const getRef = () => ref;
	const setRef = (drawn: Element | null | undefined) => {
		ref = drawn;
		told?.(drawn);
	};
</script>

<Overlay
	returnFocusRef={undefined}
	onEscape={ignore}
	onClickOutside={ignore}
	{...overlay}
	bind:ref={getRef, setRef}
>
	{#if size}<div style="width: {size[0]}px; height: {size[1]}px"></div>{:else}Hello{/if}
</Overlay>
