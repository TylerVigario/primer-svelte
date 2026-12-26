<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Skeleton/SkeletonBox.tsx, SkeletonBox.module.css and skeleton.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- it is drawn at once when its delay is taken away while it waits, where Primer's is never drawn.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is SkeletonBox, where Primer's CSS modules give it two hashed names, and Svelte adds
	  its scoping class, which makes each rule one class more specific, and scopes the name of the
	  keyframes.
-->
<!--
	@component
	A gray box in the place of something that is loading. Screen readers pass over it, so say in text
	that something is loading.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { SkeletonBoxProps } from './types.js';

	let {
		height,
		width,
		class: className,
		style,
		delay,
		children,
		'data-component': dataComponent,
		ref = $bindable(),
		...rest
	}: SkeletonBoxProps = $props();

	// Once it is drawn it stays, whatever its delay becomes.
	let isVisible = $state(untrack(() => !delay));

	$effect(() => {
		if (!delay) {
			// Primer's does nothing here, so one that was waiting is never drawn.
			isVisible = true;
			return;
		}

		const timeoutId = setTimeout(
			() => {
				isVisible = true;
			},
			typeof delay === 'number' ? delay : delay === 'short' ? 300 : 1000
		);

		return () => clearTimeout(timeoutId);
	});

	const size = $derived(
		Object.entries({ height, width })
			.filter(([, value]) => value || value === 0)
			.map(([name, value]) => `${name}:${typeof value === 'number' ? `${value}px` : value}`)
	);
</script>

{#if isVisible}
	<div
		bind:this={ref}
		class={[className, 'SkeletonBox']}
		style={[...size, style].filter(Boolean).join(';') || undefined}
		{...rest}
		data-component={dataComponent ?? 'SkeletonBox'}
	>
		{@render children?.()}
	</div>
{/if}

<style>
	/*
	The shimmer moves a masked layer with `transform` instead of animating `mask-position`, so the
	compositor can run it without a style recalc and repaint on every frame. The layer is 3x the box
	width and its mask tile is 2x the box width, so it moves by one tile.
	*/
	@keyframes shimmer {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(calc(200% / 3));
		}
	}

	.SkeletonBox {
		display: block;
		height: 1rem;
		background-color: var(--skeletonLoader-bgColor);
		border-radius: var(--borderRadius-small);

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
</style>
