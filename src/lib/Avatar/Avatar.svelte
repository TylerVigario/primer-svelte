<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Avatar/Avatar.tsx
	and Avatar.module.css, in github.com/primer/react, with the ranges its media queries name,
	viewportRange-narrow, -regular and -wide in @primer/primitives, written out.

	It leaves out nothing.

	It departs from Primer only in that:
	- given a size for some viewport ranges and not others, it is its regular size on a wide screen
	  without a wide one, and 20 pixels in any other range without one, where Primer's is the size of
	  its picture.
	- in an AvatarStack, it tells the stack its size and takes the stack's shape, where Primer's
	  AvatarStack reads and replaces its props.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Avatar, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class.
	- Svelte's server adds an onload and an onerror to it, which keep the event of a picture that
	  loads before the page hydrates for the app's own handler.
-->
<!--
	@component
	The picture of a user or an organization, in a circle or a square.
-->
<script lang="ts">
	import { getAvatarStackContext } from '../AvatarStack/AvatarStackContext.js';
	import { isResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
	import { DEFAULT_AVATAR_SIZE } from './defaultSize.js';
	import type { AvatarProps } from './types.js';

	let {
		alt = '',
		size = DEFAULT_AVATAR_SIZE,
		square: squareProp = false,
		class: className,
		style,
		ref = $bindable(),
		...rest
	}: AvatarProps = $props();

	const stack = getAvatarStackContext();
	if (stack) $effect.pre(() => stack.addSize(() => size));

	const square = $derived(stack?.square || squareProp);
	const fixedSize = $derived(isResponsiveValue(size) ? undefined : size);
	const cssSizeVars = $derived(
		Object.entries(isResponsiveValue(size) ? size : { regular: size })
			.map(([key, value]) => `--avatarSize-${key}:${value}px`)
			.join(';')
	);
</script>

<img
	bind:this={ref}
	data-component="Avatar"
	class={[className, 'Avatar']}
	{alt}
	data-responsive={fixedSize === undefined ? '' : undefined}
	data-square={square ? '' : undefined}
	width={fixedSize}
	height={fixedSize}
	style={style ? `${cssSizeVars};${style}` : cssSizeVars}
	{...rest}
/>

<style>
	/* 20px is DEFAULT_AVATAR_SIZE. */
	:where(.Avatar) {
		display: inline-block;
		width: var(--avatarSize-regular, 20px);
		height: var(--avatarSize-regular, 20px);
		overflow: hidden; /* Ensure page layout in Firefox should images fail to load */
		line-height: 1;
		vertical-align: middle;
		border-radius: 50%;
		box-shadow: 0 0 0 1px var(--avatar-borderColor);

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
</style>
