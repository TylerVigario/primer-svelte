<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Sidebar and
	SidebarDivider in packages/react/src/PageLayout/PageLayout.tsx, and their rules in
	PageLayout.module.css, in github.com/primer/react, with the viewport ranges from
	@primer/primitives' functional/size/viewport.css written out where they are used, as Primer's
	build writes them.

	It leaves out nothing.

	It departs from Primer in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its gap is on the side of the content in right-to-left text too, where Primer's is on the other
	  side.
	- it is as tall as the layout, also one that is as tall as what is in it, where Primer's is then only
	  as tall as its own content.
	- full screen on narrow viewports, it has no gap, where Primer's keeps it, so that one at the end
	  is pushed past the edge of the screen by it.
	- hidden on regular viewports and not on wide ones, it is drawn on wide ones, where Primer's stays
	  hidden.
	- it is resized as said in usePaneWidth.svelte.ts and DragHandle.svelte: its `currentWidth` can be
	  bound, and it does right what Primer's gets wrong.
	- it notices content that comes to overflow it later, as said in useOverflow.svelte.ts.
	- its spacing and its named widths come from its stylesheet, as said in PageLayout.svelte. Its
	  style attribute has only what `width`, `minWidth` and resizing make of its width.
	- its classes are SidebarWrapper and Sidebar, where Primer's CSS modules give them hashed names,
	  and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A sidebar as tall as a PageLayout, beside its header, content and footer, in its `sidebar`. What
	overflows it scrolls, and then it is a region that needs an `aria-label` or `aria-labelledby`.
-->
<script lang="ts">
	import { useOverflow } from '../internal/hooks/useOverflow.svelte.js';
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import DragHandle from './DragHandle.svelte';
	import { getPageLayoutContext } from './PageLayoutContext.js';
	import { regionAttributes } from './regionAttributes.js';
	import type { PageLayoutSidebarProps } from './types.js';
	import { besideSidebar, defaultMinWidth, usePaneWidth } from './usePaneWidth.svelte.js';
	import VerticalDivider from './VerticalDivider.svelte';

	let {
		'aria-label': label,
		'aria-labelledby': labelledBy,
		position = 'start',
		width = 'medium',
		minWidth = defaultMinWidth,
		resizable = false,
		widthStorageKey,
		onResizeEnd,
		currentWidth = $bindable(),
		padding = 'none',
		divider = 'none',
		sticky = false,
		responsiveVariant = 'default',
		hidden = false,
		children,
		id,
		class: className,
		style,
		'data-component': dataComponent = 'PageLayout.Sidebar',
		ref = $bindable()
	}: PageLayoutSidebarProps = $props();

	let sidebar: HTMLDivElement | null | undefined = $state();
	const overflow = useOverflow(() => sidebar);

	const paneWidth = usePaneWidth(
		{
			get width() {
				return width;
			},
			get minWidth() {
				return minWidth;
			},
			get resizable() {
				return resizable;
			},
			get widthStorageKey() {
				return widthStorageKey;
			},
			get onResizeEnd() {
				return onResizeEnd;
			},
			get currentWidth() {
				return currentWidth;
			},
			set currentWidth(next) {
				currentWidth = next;
			}
		},
		besideSidebar,
		true
	);

	// Whether it is being resized, which its layout is told of as well.
	const layout = getPageLayoutContext();
	let isDragging = $state(false);
</script>

{#snippet sidebarDivider()}
	<VerticalDivider variant={resizable ? 'line' : divider} {position} class="SidebarVerticalDivider">
		{#if resizable}
			<!-- At the end, the arrow keys widen it the other way, as its handle is on its other side. -->
			<DragHandle
				aria-valuemin={paneWidth.min}
				aria-valuemax={paneWidth.max}
				aria-valuenow={paneWidth.current}
				onDragStart={(clientX: number, handle: HTMLElement) =>
					paneWidth.start(clientX, sidebar!, handle)}
				onDrag={(value: number, isKeyboard: boolean) =>
					isKeyboard
						? paneWidth.widenBy(position === 'end' ? -value : value)
						: paneWidth.dragTo(value)}
				onDragEnd={paneWidth.end}
				ondblclick={paneWidth.reset}
				bind:dragging={
					() => isDragging,
					(dragging) => {
						isDragging = dragging;
						if (layout) layout.sidebarDragging = dragging;
					}
				}
			/>
		{/if}
	</VerticalDivider>
{/snippet}

<div
	class={['SidebarWrapper', className]}
	{style}
	{...getResponsiveAttributes('is-hidden', hidden)}
	data-position={position}
	data-sticky={sticky || undefined}
	data-responsive-variant={responsiveVariant !== 'default' ? responsiveVariant : undefined}
>
	{#if position === 'end'}{@render sidebarDivider()}{/if}
	<div
		bind:this={
			() => sidebar,
			(drawn) => {
				sidebar = drawn;
				ref = drawn;
			}
		}
		{...regionAttributes('Sidebar', overflow.current, label, labelledBy)}
		id={id || undefined}
		class="Sidebar"
		data-component={dataComponent}
		data-width={typeof width === 'object' ? 'custom' : width}
		data-resizable={resizable || undefined}
		data-dragging={isDragging || undefined}
		data-padding={padding}
		style={paneWidth.style}
	>
		{@render children?.()}
	</div>
	{#if position === 'start'}{@render sidebarDivider()}{/if}
</div>

<style>
	.SidebarWrapper {
		/* Current layout structure:
    -- [Sidebar] | [Resizable Divider] --
  */
		display: flex;
		flex-direction: row;
		flex-shrink: 0;

		&:where([data-is-hidden='true']) {
			display: none;
		}

		/* Position: start (left side) */
		&:where([data-position='start']) {
			order: -1;
			margin-inline-end: var(--spacing-column);
		}

		/* Position: end (right side) */
		&:where([data-position='end']) {
			order: 1;
			margin-inline-start: var(--spacing-column);
		}

		/* Sticky sidebar */
		&:where([data-sticky]) {
			position: sticky;
			top: 0;
			height: 100vh;
		}

		/* Narrow viewport */
		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-is-hidden-narrow='true']) {
				display: none;
			}

			/* Fullscreen mode at narrow viewport */
			&:where([data-responsive-variant='fullscreen']) {
				position: fixed;
				top: 0;
				left: 0;
				margin-inline: 0;
				width: 100vw;
				height: 100vh;
				min-width: unset;
				max-width: unset;
				border-radius: 0;
				z-index: 999;
				background-color: var(--bgColor-default);
			}
		}

		/* Regular viewport */
		@media (min-width: 48rem) {
			&:where([data-is-hidden-regular='true']) {
				display: none;
			}
		}

		/* Wide viewport */
		@media (min-width: 87.5rem) {
			&:where([data-is-hidden-wide='true']) {
				display: none;
			}

			/* The regular range has no upper end, so what is hidden in it needs showing again. */
			&:where([data-is-hidden-wide='false']) {
				display: flex;
			}
		}
	}

	.Sidebar {
		width: var(--pane-width-size);
		height: 100%;
		padding: var(--spacing);
		overflow: auto;

		/* In fullscreen mode at narrow, sidebar takes full available space */
		@media (max-width: calc(48rem - 0.02px)) {
			:where([data-responsive-variant='fullscreen']) > & {
				width: 100%;
				height: 100%;
				min-width: unset;
				max-width: unset;
			}
		}

		&:where([data-resizable]) {
			--pane-min-width: 256px;
			--pane-max-width: 100vw;

			width: 100%;

			@media screen and (min-width: 768px) {
				width: clamp(
					var(--pane-min-width),
					var(--pane-width),
					min(var(--pane-max-width), 100vw - var(--sidebar-max-width-diff))
				);
			}
		}

		&:where([data-dragging]) {
			contain: layout style paint;
			pointer-events: none;
		}

		&:where([data-width='small']) {
			--pane-width-size: var(--pane-width-small);
			--pane-width: 256px;
		}

		&:where([data-width='medium']) {
			--pane-width-size: var(--pane-width-medium);
			--pane-width: 296px;
		}

		&:where([data-width='large']) {
			--pane-width-size: var(--pane-width-large);
			--pane-width: 320px;
		}

		&:where([data-width='custom']) {
			--pane-width-size: var(--pane-width-custom);
			--pane-width: var(--pane-width-custom);
		}

		&:where([data-padding='none']) {
			--spacing: var(--spacing-none);
		}

		&:where([data-padding='condensed']) {
			--spacing: var(--spacing-condensed);
		}

		&:where([data-padding='normal']) {
			--spacing: var(--spacing-normal);
		}
	}
</style>
