<!-- Banners whose titles are parts. -->
<script lang="ts">
	import { Banner } from './index.js';
	import type { BannerProps, BannerTitleProps } from './types.js';

	let {
		titles = [{}],
		own
	}: { titles?: (BannerTitleProps & { text?: string })[]; own?: Partial<BannerProps> } = $props();
</script>

{#each titles as { text = 'Storage is almost full', ...title }, index (index)}
	<Banner {...own}><Banner.Title {...title}>{text}</Banner.Title></Banner>
{/each}
