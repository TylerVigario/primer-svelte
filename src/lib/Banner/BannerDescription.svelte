<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): BannerDescription in
	packages/react/src/Banner/Banner.tsx, in github.com/primer/react.

	It leaves out nothing, and departs from Primer in nothing.
-->
<!--
	@component
	More about what the title of a Banner says, for a description with attributes of its own.
-->
<script lang="ts">
	import type { BannerDescriptionProps } from './types.js';

	let { class: className, children, ...rest }: BannerDescriptionProps = $props();
</script>

<div {...rest} class={['BannerDescription', className]} data-component="Banner.Description">
	{@render children?.()}
</div>
