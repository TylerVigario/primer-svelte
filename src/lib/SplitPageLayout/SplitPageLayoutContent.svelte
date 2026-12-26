<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Content in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in what ../PageLayout/PageLayoutContent.svelte says.
-->
<!--
	@component
	A SplitPageLayout's content, the page's main landmark.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutContentProps } from './types.js';

	let { width = 'large', padding = 'normal', ...rest }: SplitPageLayoutContentProps = $props();
</script>

<PageLayout.Content data-component="SplitPageLayout.Content" {width} {padding} {...rest} />
