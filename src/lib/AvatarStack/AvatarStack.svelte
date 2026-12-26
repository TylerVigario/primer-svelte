<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/AvatarStack/AvatarStack.tsx and AvatarStack.module.css, in
	github.com/primer/react, with the ranges its media queries name, viewportRange-narrow, -regular
	and -wide in @primer/primitives, written out.

	It leaves out:
	- the data-avatar-count attribute, the classes pc-AvatarStack--two, --three and --three-plus, and
	  the class pc-AvatarItem on each avatar: a Svelte component can't count its children or change
	  their props.
	- the circle's edge around an only avatar, which Primer's own rule for an img always overrides,
	  and the mask of a square, whose gradient isn't valid CSS, so browsers drop it.

	It departs from Primer in that:
	- its Avatars tell it their sizes, and take its shape, from its context, wherever they are inside
	  it, where Primer reads and replaces its children's props. So an Avatar in a link is drawn as one
	  on its own is, and fills the link. In Primer, one in a link doesn't count towards the stack's
	  size, is cropped to it or leaves the link part empty, and doesn't take the stack's shape.
	- without a size of its own, it is the size of its Avatars only once it is in the browser. The
	  server draws it before the Avatars in it, so at 20 pixels.
	- anything in it that isn't an Avatar or a SkeletonAvatar has no size, where Primer takes it for
	  one of 20 pixels.
	- a SkeletonAvatar in it is drawn as an Avatar is, in the stack's size and shape, where Primer's is
	  always round.
	- without a wide size, it is its regular size on a wide screen, as this port's Avatar is, where
	  Primer's is 20 pixels.
	- its stylesheet asks with :has() how many avatars are in it, and picks each by its place, where
	  Primer's asks for the attribute and the class left out above. The rules for the avatars reach
	  past Svelte's scoping, anchored to its own elements, as other components draw them.
	- its classes are AvatarStack and AvatarStackBody, where Primer's CSS modules give them hashed
	  names, and Svelte adds its scoping class, which makes most rules one class more specific.
-->
<!--
	@component
	The pictures of several users or organizations, overlapping, which spread apart while the stack is
	hovered or focused.
-->
<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { DEFAULT_AVATAR_SIZE } from '../Avatar/defaultSize.js';
	import type { AvatarProps } from '../Avatar/types.js';
	import { isResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';
	import { hasInteractiveNodes } from '../internal/utils/hasInteractiveNodes.js';
	import { setAvatarStackContext } from './AvatarStackContext.js';
	import type { AvatarStackProps } from './types.js';

	let {
		children,
		variant = 'cascade',
		shape = 'circle',
		alignRight,
		disableExpand,
		size,
		class: className,
		style
	}: AvatarStackProps = $props();

	const avatarSizes = new SvelteSet<() => AvatarProps['size']>();

	setAvatarStackContext({
		get square() {
			return shape === 'square';
		},
		addSize(avatarSize) {
			avatarSizes.add(avatarSize);
			return () => avatarSizes.delete(avatarSize);
		}
	});

	// The pixels a size comes to in a viewport range, as an Avatar of that size is drawn.
	function sizeIn(range: 'narrow' | 'regular' | 'wide', value: AvatarProps['size']) {
		if (!isResponsiveValue(value)) return value || DEFAULT_AVATAR_SIZE;
		return value[range] || (range === 'wide' && value.regular) || DEFAULT_AVATAR_SIZE;
	}

	function stackSizeIn(range: 'narrow' | 'regular' | 'wide') {
		// Without a size of its own, the stack is as small as the smallest Avatar in it.
		const sizes = size ? [size] : Array.from(avatarSizes, (avatarSize) => avatarSize());
		return sizes.length
			? Math.min(...sizes.map((value) => sizeIn(range, value)))
			: DEFAULT_AVATAR_SIZE;
	}

	const responsive = $derived(!size || isResponsiveValue(size));
	const cssSizeVars = $derived(
		responsive
			? (['narrow', 'regular', 'wide'] as const)
					.map((range) => `--stackSize-${range}:${stackSizeIn(range)}px`)
					.join(';')
			: `--avatar-stack-size:${size as number}px`
	);

	let body: HTMLDivElement;
	let hasInteractiveChildren = $state(false);

	$effect(() => {
		const interactiveChildren = () => {
			hasInteractiveChildren = hasInteractiveNodes(body);
		};

		const observer = new MutationObserver(interactiveChildren);
		observer.observe(body, { childList: true });

		// Call on initial render, then call it again only if there's a mutation
		interactiveChildren();

		return () => observer.disconnect();
	});
</script>

<span
	data-component="AvatarStack"
	data-variant={variant}
	data-shape={shape}
	data-align-right={alignRight ? '' : undefined}
	data-responsive={responsive ? '' : undefined}
	class={[
		{
			'pc-AvatarStack--variant': variant,
			'pc-AvatarStack--shape': shape,
			'pc-AvatarStack--right': alignRight
		},
		className,
		'AvatarStack'
	]}
	style={style ? `${cssSizeVars};${style}` : cssSizeVars}
>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={body}
		data-component="AvatarStack.Body"
		data-disable-expand={disableExpand ? '' : undefined}
		class={[
			{ 'pc-AvatarStack--disableExpand': disableExpand },
			'pc-AvatarStackBody',
			'AvatarStackBody'
		]}
		tabindex={!hasInteractiveChildren && !disableExpand ? 0 : undefined}
	>
		<!-- eslint-disable-next-line svelte/no-useless-mustaches -- Svelte leaves out a space written bare. -->
		{' '}{@render children?.()}
	</div>
</span>

<style>
	.AvatarStack {
		--avatar-border-width: 1px;
		--mask-size: calc(100% + (var(--avatar-border-width) * 2));
		--mask-start: -1;
		--opacity-step: 15%;

		position: relative;
		display: flex;
		min-width: var(--avatar-stack-size);
		height: var(--avatar-stack-size);
		isolation: isolate;

		&:where([data-variant='cascade']) {
			--overlap-size: calc(var(--avatar-stack-size) * 0.55);
			--overlap-size-avatar-three-plus: calc(var(--avatar-stack-size) * 0.85);
		}

		&:where([data-variant='stack']) {
			--overlap-size: calc(var(--avatar-stack-size) * 0.55);
			--overlap-size-avatar-three-plus: calc(var(--avatar-stack-size) * 0.55);
		}

		&:where([data-responsive]) {
			@media screen and (max-width: calc(48rem - 0.02px)) {
				--avatar-stack-size: var(--stackSize-narrow);
			}

			@media screen and (min-width: 48rem) {
				--avatar-stack-size: var(--stackSize-regular);
			}

			@media screen and (min-width: 87.5rem) {
				--avatar-stack-size: var(--stackSize-wide);
			}
		}

		/*
		The stack is as wide as its first avatar and what shows of the next ones, up to the fourth:
		what shows of one is its size less the overlap.
		*/
		&:where(:has(> .AvatarStackBody > :global(:nth-child(2):last-child))) {
			min-width: calc(var(--avatar-stack-size) + (var(--avatar-stack-size) - var(--overlap-size)));
		}

		&:where([data-variant='cascade']):where(
				:has(> .AvatarStackBody > :global(:nth-child(3):last-child))
			) {
			min-width: calc(
				var(--avatar-stack-size) + (var(--avatar-stack-size) - var(--overlap-size)) +
					(var(--avatar-stack-size) - var(--overlap-size-avatar-three-plus))
			);
		}

		&:where([data-variant='stack']):where(
				:has(> .AvatarStackBody > :global(:nth-child(3):last-child))
			) {
			min-width: calc(
				var(--avatar-stack-size) +
					(var(--avatar-stack-size) - var(--overlap-size-avatar-three-plus)) * 2
			);
		}

		&:where([data-variant='cascade']):where(:has(> .AvatarStackBody > :global(:nth-child(4)))) {
			min-width: calc(
				var(--avatar-stack-size) + (var(--avatar-stack-size) - var(--overlap-size)) +
					(var(--avatar-stack-size) - var(--overlap-size-avatar-three-plus)) * 2
			);
		}

		&:where([data-variant='stack']):where(:has(> .AvatarStackBody > :global(:nth-child(4)))) {
			min-width: calc(
				var(--avatar-stack-size) +
					(var(--avatar-stack-size) - var(--overlap-size-avatar-three-plus)) * 3
			);

			--overlap-size: var(--overlap-size-avatar-three-plus);
		}

		&:where([data-align-right]) {
			--mask-start: 1;

			direction: rtl;
		}
	}

	.AvatarStackBody {
		position: absolute;
		display: flex;

		&:where([data-disable-expand]) {
			position: relative;
		}
	}

	/* Each avatar in the stack, or what holds it, such as a link. */
	.AvatarStackBody > :global(*) {
		--avatarSize-regular: var(--avatar-stack-size);

		position: relative;
		display: flex;
		width: var(--avatar-stack-size);
		height: var(--avatar-stack-size);
		overflow: hidden;
		flex-shrink: 0;
		transition:
			margin 0.2s ease-in-out,
			opacity 0.2s ease-in-out,
			mask-position 0.2s ease-in-out,
			mask-size 0.2s ease-in-out;
	}

	/* An avatar in a link fills it. */
	.AvatarStackBody > :global(* [data-component='Avatar']),
	.AvatarStackBody > :global(* [data-component='SkeletonAvatar']) {
		width: var(--avatar-stack-size);
		height: var(--avatar-stack-size);
	}

	/* The only one in the stack, which isn't an img. */
	.AvatarStack:where([data-shape='square'])
		> .AvatarStackBody
		> :global(:where(:first-child:last-child)) {
		box-shadow: 1px 0 rgb(0, 0, 0, 1);
	}

	.AvatarStack:where([data-shape='square'][data-align-right])
		> .AvatarStackBody
		> :global(:where(:first-child:last-child)) {
		box-shadow: -1px 0 rgb(0, 0, 0, 1);
	}

	.AvatarStack:where([data-shape='circle']) > .AvatarStackBody > :global(img) {
		box-shadow: 0 0 0 var(--avatar-border-width) transparent;
	}

	.AvatarStackBody
		> :global(
			:not([data-component='Avatar'], [data-component='SkeletonAvatar']):not(:has([data-square]))
		) {
		border-radius: 50%;
	}

	.AvatarStack:where([data-shape='square']) > .AvatarStackBody > :global(img),
	.AvatarStack:where([data-shape='square'])
		> .AvatarStackBody
		> :global([data-component='SkeletonAvatar']) {
		box-shadow: 1px 0 rgb(255, 255, 255, 1);
	}

	.AvatarStack:where([data-shape='square'][data-align-right]) > .AvatarStackBody > :global(img),
	.AvatarStack:where([data-shape='square'][data-align-right])
		> .AvatarStackBody
		> :global([data-component='SkeletonAvatar']) {
		box-shadow: -1px 0 rgb(255, 255, 255, 1);
	}

	.AvatarStackBody > :global(:first-child) {
		margin-inline-start: 0;
	}

	.AvatarStackBody > :global(:nth-child(n + 2)) {
		margin-inline-start: calc(var(--overlap-size) * -1);
		mask-repeat: no-repeat, no-repeat;
		mask-size:
			var(--mask-size) var(--mask-size),
			auto;
		mask-composite: exclude;

		/*
		What shows of the avatar, its size less the overlap, to its left, or to its right in a stack
		aligned right, and then the width of its border.
		*/
		mask-position:
			calc(
					(var(--avatar-stack-size) - var(--overlap-size)) * var(--mask-start) -
						var(--avatar-border-width)
				)
				center,
			0 0;

		/* HACK: This padding fixes a weird rendering bug where a tiiiiny outline is visible at the edges of the element */
		padding: 0.1px;
	}

	/* Circular mask */
	.AvatarStack:where([data-shape='circle']) > .AvatarStackBody > :global(:nth-child(n + 2)) {
		mask-image:
			radial-gradient(at 50% 50%, rgb(0, 0, 0) 70%, rgb(0, 0, 0, 0) 71%),
			linear-gradient(rgb(0, 0, 0) 0 0);
	}

	.AvatarStack:where([data-variant='cascade']) > .AvatarStackBody > :global(:nth-child(n + 3)) {
		--overlap-size: var(--overlap-size-avatar-three-plus);

		opacity: calc(100% - 2 * var(--opacity-step));
	}

	.AvatarStack:where([data-variant='cascade']) > .AvatarStackBody > :global(:nth-child(n + 4)) {
		opacity: calc(100% - 3 * var(--opacity-step));
	}

	.AvatarStack:where([data-variant='cascade']) > .AvatarStackBody > :global(:nth-child(n + 5)) {
		opacity: calc(100% - 4 * var(--opacity-step));
	}

	.AvatarStackBody > :global(:nth-child(1)) {
		z-index: 5;
	}

	.AvatarStackBody > :global(:nth-child(2)) {
		z-index: 4;
	}

	.AvatarStackBody > :global(:nth-child(3)) {
		z-index: 3;
	}

	.AvatarStackBody > :global(:nth-child(4)) {
		z-index: 2;
	}

	.AvatarStackBody > :global(:nth-child(5)) {
		z-index: 1;
	}

	.AvatarStackBody > :global(:nth-child(n + 6)) {
		position: absolute;
		visibility: hidden;
		opacity: 0;
	}

	.AvatarStackBody:not([data-disable-expand]):hover,
	.AvatarStackBody:not([data-disable-expand]):focus-within {
		width: auto;
	}

	.AvatarStackBody:not([data-disable-expand]):hover > :global(*),
	.AvatarStackBody:not([data-disable-expand]):focus-within > :global(*) {
		--mask-size: 100%; /* reset size of the mask to prevent unintentionally clipping due to the additional size created by the border width */

		position: relative;
		margin-inline-start: var(--base-size-4);
		visibility: visible;
		opacity: 1;

		/* The whole of the avatar, to its left, or to its right in a stack aligned right. */
		mask-position:
			calc(var(--avatar-stack-size) * var(--mask-start)) center,
			0 0;
	}

	.AvatarStackBody:not([data-disable-expand]):hover > :global(:first-child),
	.AvatarStackBody:not([data-disable-expand]):focus-within > :global(:first-child) {
		margin-inline-start: 0;
	}
</style>
