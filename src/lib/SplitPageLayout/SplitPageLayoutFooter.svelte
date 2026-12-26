<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Footer in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in what ../PageLayout/PageLayoutFooter.svelte says.
-->
<!--
	@component
	A SplitPageLayout's footer, below its content, with a line above it.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutFooterProps } from './types.js';

	let { padding = 'normal', divider = 'line', ...rest }: SplitPageLayoutFooterProps = $props();
</script>

<PageLayout.Footer data-component="SplitPageLayout.Footer" {padding} {divider} {...rest} />
