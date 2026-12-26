<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Root in
	packages/react/src/SplitPageLayout/SplitPageLayout.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that it takes its header, footer and sidebar as the snippets
	`header`, `footer` and `sidebar`, as said in ../PageLayout/PageLayout.svelte.
-->
<!--
	@component
	A PageLayout as wide as the viewport, whose parts touch, with a line between them: a header, the
	content with a pane beside it, a footer, and a sidebar as tall as them all.
-->
<script lang="ts">
	import { PageLayout } from '../PageLayout/index.js';
	import type { SplitPageLayoutProps } from './types.js';

	let props: SplitPageLayoutProps = $props();
</script>

<PageLayout
	data-component="SplitPageLayout"
	containerWidth="full"
	padding="none"
	columnGap="none"
	rowGap="none"
	{...props}
/>
