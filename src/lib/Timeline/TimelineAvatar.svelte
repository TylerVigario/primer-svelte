<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineAvatar in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer only in that it is on the other side in right-to-left text, before the line there too
	(primer/react issue 9636), its ref is a bindable prop, where React forwards a ref, and its classes are as
	Timeline's.
-->
<!--
	@component
	The picture of who or what did something, in the space before a Timeline's line. What the timeline is in has
	to leave that space, 72 pixels for an Avatar of 40.
-->
<script lang="ts">
	import type { TimelineAvatarProps } from './types.js';

	let { class: className, children, ref = $bindable(), ...rest }: TimelineAvatarProps = $props();
</script>

<div bind:this={ref} {...rest} class={[className, 'TimelineItemAvatar']}>
	{@render children?.()}
</div>

<style>
	.TimelineItemAvatar {
		position: absolute;
		/* Place avatar in the gutter before the rail, aligned with surrounding actor avatars (~72px from item content) */
		inset-inline-start: calc(-1 * (var(--base-size-40) + var(--base-size-32)));
		/* Vertically center against the default badge (16px padding-top + 16px half-badge) */
		top: calc(var(--base-size-16) + var(--base-size-16));
		z-index: 1;
		transform: translateY(-50%);
	}
</style>
