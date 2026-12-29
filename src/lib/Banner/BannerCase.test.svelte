<!-- A banner of the cases in BannerMarkup.ts, in an element of a set width. -->
<script lang="ts">
	import { texts, type BannerCase } from '../../testing/BannerMarkup.js';
	import { SearchIcon } from '../octicons/index.js';
	import { Banner } from './index.js';

	let {
		own,
		primary,
		secondary,
		primaryProps,
		secondaryProps,
		dismiss,
		visual,
		titlePart,
		descriptionPart,
		marked,
		width,
		ondismiss
	}: BannerCase & { ondismiss?: () => void } = $props();
</script>

{#snippet leadingVisual()}<SearchIcon />{/snippet}
{#snippet primaryAction()}<Banner.PrimaryAction {...primaryProps}>
		{primary}
	</Banner.PrimaryAction>{/snippet}
{#snippet secondaryAction()}<Banner.SecondaryAction {...secondaryProps}>
		{secondary}
	</Banner.SecondaryAction>{/snippet}
{#snippet title()}Update your <em>billing</em> address{/snippet}
{#snippet description()}It is <strong>out of date</strong>.{/snippet}

<div class="around" style:width={width === undefined ? undefined : `${width}px`}>
	<Banner
		leadingVisual={visual ? leadingVisual : undefined}
		primaryAction={primary ? primaryAction : undefined}
		secondaryAction={secondary ? secondaryAction : undefined}
		onDismiss={dismiss ? () => ondismiss?.() : undefined}
		{...marked && { title, description }}
		{...own}
	>
		{#if titlePart}<Banner.Title {...titlePart}>{texts.title}</Banner.Title>{/if}
		{#if descriptionPart}
			<Banner.Description {...descriptionPart}>{texts.description}</Banner.Description>
		{/if}
	</Banner>
</div>
