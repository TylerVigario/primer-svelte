<!-- An AnchoredOverlay as Primer's were drawn for src/testing/AnchoredOverlayMarkup.json. -->
<script lang="ts">
	import type { AnchoredOverlayCase } from '../../testing/AnchoredOverlayMarkup.js';
	import AnchoredOverlay from './AnchoredOverlay.svelte';

	let {
		given = {},
		at = [400, 300],
		height = 60,
		closed,
		detached
	}: AnchoredOverlayCase = $props();

	let own = $state<HTMLButtonElement>();
	const place = $derived(
		`position: absolute; left: ${at[0]}px; top: ${at[1]}px; width: 80px; height: 32px; padding: 0; border: 0`
	);
</script>

{#snippet content()}<div style="width: 200px; height: {height}px"></div>{/snippet}

{#if detached}
	<button bind:this={own} data-anchor="" style={place}>Anchor</button>
	<AnchoredOverlay
		{...given}
		open={!closed}
		anchorRef={own}
		renderAnchor={null}
		children={content}
	/>
{:else}
	<AnchoredOverlay {...given} open={!closed} children={content}>
		{#snippet renderAnchor(anchor)}
			<button {...anchor} data-anchor="" style={place}>Anchor</button>
		{/snippet}
	</AnchoredOverlay>
{/if}
