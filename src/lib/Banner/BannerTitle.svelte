<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): BannerTitle in
	packages/react/src/Banner/Banner.tsx, and .BannerTitle in Banner.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- given its own id, it tells its Banner that id in the browser, so that it names the Banner once the page
	  hydrates (known to Primer: pull request 9162).
	- it hides itself where its Banner has `hideTitle`. Primer's Banner hides only the title it is given.
	- its class is BannerTitle, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	  class, which makes its rule one class more specific.
-->
<!--
	@component
	The heading of a Banner, for one that isn't an h2, or has attributes of its own. It names the Banner.
-->
<script lang="ts">
	import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.svelte';
	import { getBannerContext } from './BannerContext.svelte.js';
	import type { BannerTitleProps } from './types.js';

	let { as = 'h2', class: className, id, children, ...rest }: BannerTitleProps = $props();

	const banner = getBannerContext();

	$effect.pre(() => {
		if (!id) return;
		banner?.setOwnTitleId(id);
		return () => banner?.setOwnTitleId(undefined);
	});
</script>

{#snippet heading()}
	<svelte:element
		this={as}
		{...rest}
		id={id ?? banner?.titleId}
		class={[className, 'BannerTitle']}
		data-component="Banner.Title"
		data-banner-title=""
	>
		{@render children?.()}
	</svelte:element>
{/snippet}

{#if banner?.hideTitle}
	<VisuallyHidden>{@render heading()}</VisuallyHidden>
{:else}
	{@render heading()}
{/if}

<style>
	.BannerTitle {
		margin: 0;
		font-size: inherit;
		font-weight: var(--base-text-weight-semibold);
	}
</style>
