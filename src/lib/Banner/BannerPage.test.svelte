<!-- A page with a banner whose actions it holds on to, between two buttons. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { Banner } from './index.js';
	import type { BannerProps } from './types.js';

	interface Props {
		width?: number;
		own?: Partial<BannerProps>;
		primary?: Record<string, unknown>;
		hasPrimary?: boolean;
		isThere?: boolean;
		isHidden?: boolean;
		/** Whether the main action is one that fades as it goes, for a minute. */
		isFading?: boolean;
		focusAtOnce?: boolean;
		told?: (refs: { banner: unknown; primary: unknown; secondary: unknown }) => void;
	}
	let {
		width = 700,
		own,
		primary,
		hasPrimary = true,
		isThere = true,
		isHidden = false,
		isFading = false,
		focusAtOnce = false,
		told
	}: Props = $props();

	let bannerRef = $state<HTMLElement | null>();
	let primaryRef = $state<HTMLButtonElement | null>();
	let secondaryRef = $state<HTMLButtonElement | null>();

	onMount(() => {
		if (focusAtOnce) primaryRef?.focus();
	});
	$effect(() => told?.({ banner: bannerRef, primary: primaryRef, secondary: secondaryRef }));
</script>

<button type="button">Before</button>
<div style:width="{width}px" hidden={isHidden}>
	{#if isThere}
		<Banner title="Storage is almost full" {...own} bind:ref={bannerRef}>
			{#snippet primaryAction()}
				{#if isFading}
					<span out:fade={{ duration: 60_000 }}>
						<Banner.PrimaryAction bind:ref={primaryRef}>Buying</Banner.PrimaryAction>
					</span>
				{:else if hasPrimary}
					<Banner.PrimaryAction id="buy" {...primary} bind:ref={primaryRef}>
						Buy
					</Banner.PrimaryAction>
				{/if}
			{/snippet}
			{#snippet secondaryAction()}
				<Banner.SecondaryAction id="later" bind:ref={secondaryRef}>Later</Banner.SecondaryAction>
			{/snippet}
		</Banner>
	{/if}
</div>
<button type="button">After</button>
