<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Header in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in what ../PageLayout/PageLayoutHeader.svelte says.
-->
<!--
	@component
	A SplitPageLayout's header, above its content, with a line below it.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutHeaderProps } from './types.js';

	let { padding = 'normal', divider = 'line', ...rest }: SplitPageLayoutHeaderProps = $props();
</script>

<PageLayout.Header data-component="SplitPageLayout.Header" {padding} {divider} {...rest} />
