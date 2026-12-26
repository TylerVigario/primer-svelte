<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Root in
	packages/react/src/PageLayout/PageLayout.tsx, and PageLayout.module.css, in
	github.com/primer/react, with the viewport ranges from @primer/primitives'
	functional/size/viewport.css written out where they are used, as Primer's build writes them.

	It leaves out nothing.

	It departs from Primer where Svelte or a Content Security Policy needs it to:
	- It takes its header, footer and sidebar as the snippets `header`, `footer` and `sidebar`, where
	  Primer picks them out of its children. A Svelte component can't read its children.
	- Its padding and gaps are attributes its stylesheet reads, where Primer sets custom properties
	  in the style attribute of each part, which a Content Security Policy may refuse. The parts
	  inherit them from here, where Primer hands them on through a context.
	- Its classes are PageLayoutRoot, PageLayoutWrapper and PageLayoutContent, where Primer's CSS
	  modules give them hashed names, and Svelte adds its scoping class, which makes each rule one
	  class more specific.
-->
<!--
	@component
	The parts of a page: a header, the content with a pane beside it, a footer, and a sidebar as tall
	as them all.
-->
<script lang="ts">
	import { setPageLayoutContext } from './PageLayoutContext.js';
	import type { PageLayoutProps } from './types.js';

	let {
		containerWidth = 'xlarge',
		padding = 'normal',
		rowGap = 'normal',
		columnGap = 'normal',
		children,
		class: className,
		style,
		'data-component': dataComponent = 'PageLayout',
		header,
		footer,
		sidebar
	}: PageLayoutProps = $props();

	const dragging = $state({ paneDragging: false, sidebarDragging: false });
	setPageLayoutContext(dragging);
</script>

<div
	{style}
	class={['PageLayoutRoot', className]}
	data-component={dataComponent}
	data-padding={padding}
	data-row-gap={rowGap}
	data-column-gap={columnGap}
	data-has-sidebar={sidebar ? true : undefined}
>
	{@render sidebar?.()}
	<div
		class="PageLayoutWrapper"
		data-width={containerWidth}
		data-dragging={dragging.sidebarDragging || undefined}
	>
		{@render header?.()}
		<div class="PageLayoutContent">{@render children?.()}</div>
		{@render footer?.()}
	</div>
</div>

<style>
	.PageLayoutRoot {
		/* Region Order */
		--region-order-header: 0;
		--region-order-pane-start: 1;
		--region-order-content: 2;
		--region-order-pane-end: 3;
		--region-order-footer: 4;

		/* Spacing Values */
		--spacing-none: 0;
		--spacing-condensed: var(--base-size-16);
		--spacing-normal: var(--base-size-16);

		@media screen and (min-width: 1012px) {
			--spacing-normal: var(--base-size-24);
		}

		/* Pane Width Values */
		--pane-width-small: 100%;
		--pane-width-medium: 100%;
		--pane-width-large: 100%;
		/* As in usePaneWidth.svelte.ts. */
		--pane-max-width-diff: 511px;
		/* Sidebar uses a smaller diff since it doesn't need to reserve space for a file tree pane */
		--sidebar-max-width-diff: 256px;

		@media screen and (min-width: 768px) {
			--pane-width-small: 240px;
			--pane-width-medium: 256px;
			--pane-width-large: 256px;
		}

		@media screen and (min-width: 1012px) {
			--pane-width-small: 256px;
			--pane-width-medium: 296px;
			--pane-width-large: 320px;
		}

		@media screen and (min-width: 1280px) {
			--pane-max-width-diff: 959px;
		}

		/* What a pane's offsetHeader sets. */
		--offset-header: 0px;

		padding: var(--spacing);

		&:where([data-padding='none']) {
			--spacing: var(--spacing-none);
			--spacing-divider: var(--spacing-none);
		}

		&:where([data-padding='condensed']) {
			--spacing: var(--spacing-condensed);
			--spacing-divider: var(--spacing-condensed);
		}

		&:where([data-padding='normal']) {
			--spacing: var(--spacing-normal);
			--spacing-divider: var(--spacing-normal);
		}

		&:where([data-row-gap='none']) {
			--spacing-row: var(--spacing-none);
		}

		&:where([data-row-gap='condensed']) {
			--spacing-row: var(--spacing-condensed);
		}

		&:where([data-row-gap='normal']) {
			--spacing-row: var(--spacing-normal);
		}

		&:where([data-column-gap='none']) {
			--spacing-column: var(--spacing-none);
		}

		&:where([data-column-gap='condensed']) {
			--spacing-column: var(--spacing-condensed);
		}

		&:where([data-column-gap='normal']) {
			--spacing-column: var(--spacing-normal);
		}
	}

	.PageLayoutWrapper {
		display: flex;
		margin-right: auto;
		margin-left: auto;
		flex-wrap: wrap;
		/* the wrapper should match the Root's dimensions by default */
		width: 100%;
		height: 100%;

		&:where([data-width='medium']) {
			max-width: 768px;
		}

		&:where([data-width='large']) {
			max-width: 1012px;
		}

		&:where([data-width='full']) {
			max-width: 100%;
		}

		&:where([data-width='xlarge']) {
			max-width: 1280px;
		}
	}

	.PageLayoutContent {
		display: flex;
		flex: 1 1 100%;
		flex-wrap: wrap;
		max-width: 100%;

		@media (max-width: calc(48rem - 0.02px)) {
			flex-direction: column;
		}
	}

	.PageLayoutRoot:where([data-has-sidebar]) {
		/* Note: Sidebar styles are only applied when the PageLayout has a Sidebar child
    via `[data-has-sidebar`]` on the root element
  */
		display: flex;
		/*
    Current layout structure for Sidebar support:
    -- [Sidebar] | [Header + Content + Footer] | [Sidebar] --
  */
		flex-direction: row;
	}

	:where([data-has-sidebar]) > .PageLayoutWrapper {
		flex-shrink: 1;
		min-width: 0;
	}
</style>
