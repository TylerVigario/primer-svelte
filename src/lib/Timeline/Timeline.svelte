<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Timeline in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It leaves out the deprecated type TimelineItemsProps, another name of TimelineItemProps.

	It departs from Primer in that:
	- it is as wide as what it holds in something that fits its contents, such as a flex row. Primer's has no
	  width there (primer/react issue 9640; its pull request 8369 would have changed that). One with
	  Timeline.Actions still needs a width from what it is in, as they are placed by it.
	- what it clips are its own items, and not those of another Timeline in one of them (issue 9642).
	- its ref is a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific. The same goes for its parts.
-->
<!--
	@component
	A list of events in their order, joined by a vertical line. Name it with an `aria-label` or an
	`aria-labelledby`.
-->
<script lang="ts">
	import type { TimelineProps } from './types.js';

	let {
		clipSidebar,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: TimelineProps = $props();

	const clipped = $derived(clipSidebar === true ? 'both' : clipSidebar || undefined);
</script>

<!-- Safari takes a list without markers for none at all, unless it has the role. -->
<ol
	bind:this={ref}
	{...rest}
	role="list"
	class={[className, 'Timeline']}
	data-clip-sidebar={clipped}
>
	{@render children?.()}
</ol>

<style>
	.Timeline {
		display: flex;
		flex-direction: column;
		list-style: none;
		padding: 0;
		margin: 0;

		/* A container has no width of its own, so it is one only for the actions, which go by its width. */
		&:has(:global(.TimelineItemActions)) {
			container-type: inline-size;
		}

		&:where([data-clip-sidebar='start'], [data-clip-sidebar='both'])
			> :global(.TimelineItem:first-child) {
			padding-top: 0;

			> :global(.TimelineItemAvatar) {
				/* No padding-top on first item: badge center is at 0 + 16px (half-badge) */
				top: var(--base-size-16);
			}

			&:where(:global([data-condensed]))::before {
				top: var(--base-size-12);

				/* The clipped rail starts 4px below the top of the badge. */
				--timeline-rail-gap-start: calc(-1 * var(--base-size-4));
			}
		}

		&:where([data-clip-sidebar='end'], [data-clip-sidebar='both'])
			> :global(.TimelineItem:last-child) {
			padding-bottom: 0;

			&:where(:global([data-condensed]))::before {
				height: var(--base-size-12);
			}
		}
	}
</style>
