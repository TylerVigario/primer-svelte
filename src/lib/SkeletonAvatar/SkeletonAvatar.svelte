<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SkeletonAvatar/SkeletonAvatar.tsx and SkeletonAvatar.module.css, and
	Skeleton/skeleton.module.css, in github.com/primer/react, with the ranges its media queries name,
	viewportRange-narrow, -regular and -wide in @primer/primitives, written out.

	It leaves out nothing.

	It departs from Primer only in that:
	- given a size for some viewport ranges and not others, it is the size this port's Avatar is: its
	  regular size on a wide screen without a wide one, and 20 pixels in any other range without one,
	  where Primer's has no width and height.
	- on a line of text, it is in the middle, as Avatar is, where Primer's stands on the baseline, so
	  the line is up to 6 pixels higher until the Avatar takes its place.
	- in an AvatarStack, it is drawn as an Avatar is, of the stack's size and shape, where Primer's is
	  always round, and is its own size when its stylesheet comes after the stack's. So the rules for
	  its size and shape have no specificity, as Avatar's have none.
	- its ref is a bindable prop, where React takes a ref.
	- its class is SkeletonAvatar, where Primer's CSS modules give it two hashed names, and Svelte adds
	  its scoping class, which makes the shimmer's rules one class more specific, and scopes the name
	  of the keyframes.
-->
<!--
	@component
	A gray circle or square in the place of an Avatar that is loading. Screen readers pass over it, so
	say in text that something is loading.
-->
<script lang="ts">
	import { DEFAULT_AVATAR_SIZE } from '../Avatar/defaultSize.js';
	import { getAvatarStackContext } from '../AvatarStack/AvatarStackContext.js';
	import { isResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
	import { getSizeDeclarations } from '../internal/utils/getSizeDeclarations.js';
	import type { SkeletonAvatarProps } from './types.js';

	let {
		size = DEFAULT_AVATAR_SIZE,
		square: squareProp,
		class: className,
		style,
		height,
		width,
		children,
		ref = $bindable(),
		...rest
	}: SkeletonAvatarProps = $props();

	const stack = getAvatarStackContext();
	if (stack) $effect.pre(() => stack.addSize(() => size));

	const square = $derived(stack?.square || squareProp);
	const responsive = $derived(isResponsiveValue(size));
	const cssSizeVars = $derived(
		Object.entries(isResponsiveValue(size) ? size : { regular: size }).map(
			([key, value]) => `--avatarSize-${key}:${value}px`
		)
	);
</script>

<div
	bind:this={ref}
	class={[className, 'SkeletonAvatar']}
	{...rest}
	data-component="SkeletonAvatar"
	data-responsive={responsive ? '' : undefined}
	data-square={square ? '' : undefined}
	style={[...getSizeDeclarations({ height, width }), style, ...cssSizeVars]
		.filter(Boolean)
		.join(';')}
>
	{@render children?.()}
</div>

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

	/* 20px is DEFAULT_AVATAR_SIZE. */
	:where(.SkeletonAvatar) {
		display: inline-block;
		width: var(--avatarSize-regular, 20px);
		height: var(--avatarSize-regular, 20px);
		line-height: 1;
		vertical-align: middle;
		border-radius: 50%;

		&:where([data-square]) {
			border-radius: clamp(
				4px,
				calc(var(--avatarSize-regular, 20px) - 24px),
				var(--borderRadius-medium)
			);
		}

		&:where([data-responsive]) {
			@media screen and (max-width: calc(48rem - 0.02px)) {
				width: var(--avatarSize-narrow, 20px);
				height: var(--avatarSize-narrow, 20px);
			}

			@media screen and (min-width: 48rem) {
				width: var(--avatarSize-regular, 20px);
				height: var(--avatarSize-regular, 20px);
			}

			@media screen and (min-width: 87.5rem) {
				width: var(--avatarSize-wide, var(--avatarSize-regular, 20px));
				height: var(--avatarSize-wide, var(--avatarSize-regular, 20px));
			}
		}
	}

	/* Skeleton/skeleton.module.css */
	.SkeletonAvatar {
		background-color: var(--skeletonLoader-bgColor);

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
