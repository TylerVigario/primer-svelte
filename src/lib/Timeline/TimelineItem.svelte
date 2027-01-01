<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineItem in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- in right-to-left text, its line is on the side of its badge. In Primer's, it is on the other side
	  (primer/react issue 9636).
	- its line can be seen in Windows' high contrast mode (issue 9641).
	- what it says of its badge and avatar holds for its own, and not for those in another Timeline in it
	  (issue 9642).
	- its line starts below a Timeline.Break that is before it, where Primer's is covered by that. See there.
	- its ref is a bindable prop, where React forwards a ref, and its classes are as Timeline's.
-->
<!--
	@component
	An event in a Timeline.
-->
<script lang="ts">
	import type { TimelineItemProps } from './types.js';

	let {
		condensed,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: TimelineItemProps = $props();
</script>

<li
	bind:this={ref}
	{...rest}
	class={[className, 'Timeline-Item', 'TimelineItem']}
	data-condensed={condensed ? '' : undefined}
>
	{@render children?.()}
</li>

<style>
	.TimelineItem {
		--timeline-missing-badge-space: 0px;

		position: relative;
		display: flex;
		padding: var(--base-size-16) 0;
		margin-inline-start: var(--base-size-16);

		&:where(:has(> :global(.TimelineBody)):not(:has(> :global(.TimelineBadgeWrapper)))) {
			/* 32px badge - 15px rail overlap + 8px gap */
			--timeline-missing-badge-space: calc(var(--base-size-32) - 15px + var(--base-size-8));
		}

		&::before {
			position: absolute;
			top: 0;
			bottom: 0;
			inset-inline-start: 0;
			display: block;
			width: 2px;
			content: '';
			background-color: var(--borderColor-muted);

			@media (forced-colors: active) {
				background-color: CanvasText;
			}
		}

		&:where([data-condensed]) {
			padding-top: var(--base-size-4);
			padding-bottom: 0;

			&:last-child {
				padding-bottom: var(--base-size-16);
			}

			/* Cut the gap in the rail so the surface behind the badge shows through. */
			&:has(> :global(.TimelineBadgeWrapper))::before {
				--timeline-rail-gap-start: calc(var(--base-size-4) + var(--base-size-8));
				--timeline-rail-gap-end: calc(var(--timeline-rail-gap-start) + 16px);

				mask-image: linear-gradient(
					to bottom,
					#000 var(--timeline-rail-gap-start),
					transparent var(--timeline-rail-gap-start) var(--timeline-rail-gap-end),
					#000 var(--timeline-rail-gap-end)
				);
			}

			> :global(.TimelineBadgeWrapper > .TimelineBadge) {
				height: 16px;
				margin-top: var(--base-size-8);
				margin-bottom: var(--base-size-8);
				color: var(--fgColor-muted);
				background-color: transparent;
				border: 0;
			}

			> :global(.TimelineItemAvatar) {
				/* Vertically center against the condensed badge (4px padding-top + 8px badge top margin + 8px half-badge) */
				top: calc(var(--base-size-4) + var(--base-size-8) + var(--base-size-8));
			}
		}
	}

	/* The rail starts where the space of the break ends, which reaches into the item. */
	:global(.TimelineBreak) + .TimelineItem::before {
		--timeline-break-space: var(--base-size-16);

		mask-image: linear-gradient(
			to bottom,
			transparent var(--timeline-break-space),
			#000 var(--timeline-break-space)
		);
	}

	:global(.TimelineBreak) + .TimelineItem:where([data-condensed])::before {
		--timeline-break-space: var(--base-size-12);
	}

	:global(.TimelineBreak)
		+ .TimelineItem:where([data-condensed]):has(> :global(.TimelineBadgeWrapper))::before {
		/* The badge is right below that space, so the rail starts below the badge. */
		--timeline-break-space: calc(var(--base-size-12) + 16px);
	}

	/* On a narrow timeline, its actions have a row of their own below the body, and the badge keeps its column. */
	@container (width < 480px) {
		.TimelineItem {
			display: grid;
			grid-template-columns: auto 1fr;
			grid-template-areas:
				'badge body'
				'.     actions';
		}
	}
</style>
