<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TimelineBadge in
	packages/react/src/Timeline/Timeline.tsx, and its rules in Timeline.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its space beside it follows the direction of the text, so that it is on
	the line and not on the words in right-to-left text (primer/react issue 9636), and its classes are as
	Timeline's. Like Primer's, it has no ref.
-->
<!--
	@component
	The mark of an event on the line of a Timeline, most often an icon. Give the icon a name where it says
	something that the words beside it don't.
-->
<script lang="ts">
	import type { TimelineBadgeProps } from './types.js';

	let { class: className, variant, children, ...rest }: TimelineBadgeProps = $props();
</script>

<div class="TimelineBadgeWrapper">
	<div {...rest} class={[className, 'TimelineBadge']} data-variant={variant}>
		{@render children?.()}
	</div>
</div>

<style>
	.TimelineBadgeWrapper {
		position: relative;
		z-index: 1;

		@container (width < 480px) {
			grid-area: badge;
		}
	}

	.TimelineBadge {
		display: flex;
		width: 32px;
		height: 32px;
		margin-inline-end: var(--base-size-8);
		margin-inline-start: -15px;
		flex-shrink: 0;
		overflow: hidden;
		color: var(--fgColor-muted);
		background-color: var(--timelineBadge-bgColor);
		border-color: var(--bgColor-default);
		border-style: solid;
		border-width: var(--borderWidth-thick);
		border-radius: 50%;
		align-items: center;
		justify-content: center;

		&:where([data-variant]) {
			color: var(--fgColor-onEmphasis);
		}

		&:where([data-variant='accent']) {
			background-color: var(--bgColor-accent-emphasis);
		}

		&:where([data-variant='success']) {
			background-color: var(--bgColor-success-emphasis);
		}

		&:where([data-variant='attention']) {
			background-color: var(--bgColor-attention-emphasis);
		}

		&:where([data-variant='severe']) {
			background-color: var(--bgColor-severe-emphasis);
		}

		&:where([data-variant='danger']) {
			background-color: var(--bgColor-danger-emphasis);
		}

		&:where([data-variant='done']) {
			background-color: var(--bgColor-done-emphasis);
		}

		&:where([data-variant='open']) {
			background-color: var(--bgColor-open-emphasis);
		}

		&:where([data-variant='closed']) {
			background-color: var(--bgColor-closed-emphasis);
		}

		&:where([data-variant='sponsors']) {
			background-color: var(--bgColor-sponsors-emphasis);
		}
	}
</style>
