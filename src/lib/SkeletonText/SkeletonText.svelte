<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SkeletonText/SkeletonText.tsx and SkeletonText.module.css, and
	Skeleton/skeleton.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- it keeps a max-width in its style when it has no maxWidth, where Primer's drops it.
	- its ref is a bindable prop, where React takes a ref.
	- its classes are SkeletonText and SkeletonTextWrapper, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class, which makes each rule one class more specific,
	  and scopes the name of the keyframes.
-->
<!--
	@component
	Gray lines in the place of text that is loading. Screen readers pass over them, so say in text
	that something is loading. Given several `lines`, each of them has its class and attributes, and
	its style is that of the div around them.
-->
<script lang="ts">
	import { getSizeDeclarations } from '../internal/utils/getSizeDeclarations.js';
	import type { SkeletonTextProps } from './types.js';

	let {
		lines = 1,
		maxWidth,
		size = 'bodyMedium',
		class: className,
		style,
		height,
		width,
		children,
		ref = $bindable(),
		...rest
	}: SkeletonTextProps = $props();

	const join = (...declarations: (string | null | undefined)[]) =>
		declarations.filter(Boolean).join(';') || undefined;

	const maxWidthDeclarations = $derived(getSizeDeclarations({ 'max-width': maxWidth }));
</script>

{#if lines < 2}
	<div
		bind:this={ref}
		data-text-skeleton-size={size}
		class={[className, 'SkeletonText']}
		style={join(
			...getSizeDeclarations({ height, width: width ?? '100%' }),
			style,
			...maxWidthDeclarations
		)}
		{...rest}
		data-component="SkeletonText"
	>
		{@render children?.()}
	</div>
{:else}
	<div
		data-component="multilineContainer"
		class="SkeletonTextWrapper"
		style={join(style, ...maxWidthDeclarations)}
	>
		<!-- Given { length: 2.5 }, Svelte's server draws three, and the browser two. -->
		{#each Array.from({ length: lines }), index (index)}
			<div
				bind:this={ref}
				data-component="SkeletonText"
				data-in-multiline="true"
				data-text-skeleton-size={size}
				class={[className, 'SkeletonText']}
				style={join(...getSizeDeclarations({ height, width }))}
				{...rest}
			>
				{@render children?.()}
			</div>
		{/each}
	</div>
{/if}

<style>
	/* Skeleton/skeleton.module.css: see SkeletonBox.svelte. */
	@keyframes shimmer {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(calc(200% / 3));
		}
	}

	.SkeletonText {
		--font-size: var(--text-body-size-medium);
		--line-height: var(--text-body-lineHeight-medium);
		--leading: calc(var(--font-size) * var(--line-height) - var(--font-size));

		@supports (margin-block: mod(1px, 1px)) {
			--leading: mod(var(--font-size) * var(--line-height), var(--font-size));
		}

		height: var(--font-size);
		margin-block: calc(var(--leading) / 2);
		background-color: var(--skeletonLoader-bgColor);
		border-radius: var(--borderRadius-small);

		&:where([data-in-multiline]) {
			margin-block-end: calc(var(--leading) * 2);

			&:last-child {
				min-width: 50px;
				max-width: 65%;
				margin-bottom: 0;
			}
		}

		&:where([data-text-skeleton-size='display']),
		&:where([data-text-skeleton-size='titleLarge']) {
			border-radius: var(--borderRadius-medium);
		}

		&:where([data-text-skeleton-size='display']) {
			--font-size: var(--text-display-size);
			--line-height: var(--text-display-lineHeight);
		}

		&:where([data-text-skeleton-size='titleLarge']) {
			--font-size: var(--text-title-size-large);
			--line-height: var(--text-title-lineHeight-large);
		}

		&:where([data-text-skeleton-size='titleMedium']) {
			--font-size: var(--text-title-size-medium);
			--line-height: var(--text-title-lineHeight-medium);
		}

		&:where([data-text-skeleton-size='titleSmall']) {
			--font-size: var(--text-title-size-small);
			--line-height: var(--text-title-lineHeight-small);
		}

		&:where([data-text-skeleton-size='subtitle']) {
			--font-size: var(--text-subtitle-size);
			--line-height: var(--text-subtitle-lineHeight);
		}

		&:where([data-text-skeleton-size='bodyLarge']) {
			--font-size: var(--text-body-size-large);
			--line-height: var(--text-body-lineHeight-large);
		}

		&:where([data-text-skeleton-size='bodySmall']) {
			--font-size: var(--text-body-size-small);
			--line-height: var(--text-body-lineHeight-small);
		}

		/* Skeleton/skeleton.module.css */
		@media (prefers-reduced-motion: no-preference) {
			position: relative;
			overflow: hidden;
			/* The shimmer layer paints the background so the mask can move with it */
			background-color: transparent;
			isolation: isolate;

			&::before {
				position: absolute;
				top: 0;
				bottom: 0;
				left: -200%;
				z-index: -1;
				width: 300%;
				content: '';
				background-color: var(--skeletonLoader-bgColor);
				mask-image: linear-gradient(75deg, #000 30%, rgb(0, 0, 0, 0.65) 80%);
				mask-size: calc(200% / 3) 100%;
				animation: shimmer;
				animation-duration: var(--base-duration-1000);
				animation-iteration-count: infinite;
			}
		}

		@media (forced-colors: active) {
			outline: 1px solid transparent;
			outline-offset: -1px;
		}
	}

	/* Keeps the lines' margins inside it. */
	.SkeletonTextWrapper {
		padding-block: 0.1px;
	}
</style>
