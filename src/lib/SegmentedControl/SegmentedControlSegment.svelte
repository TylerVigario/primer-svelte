<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): what
	packages/react/src/SegmentedControl/SegmentedControlButton.tsx and SegmentedControlIconButton.tsx have in
	common, with its rules in SegmentedControl.module.css, in github.com/primer/react.

	It leaves out:
	- Primer's `__SLOT__` markers, by which Primer's control finds its segments among its children.
	- the --separator-color property, which nothing reads, and a rule for an ::after that no button has.

	It departs from Primer in that:
	- one with an `aria-disabled` of "true" is disabled in all ways, as with `disabled`.
	- `aria-pressed` always says whether it is selected. An app's takes its place in Primer's.
	- no line between two segments is missing in right-to-left text. In Primer's, each is on the other side of
	  its segment there (primer/react issue 9619).
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	What a SegmentedControl.Button and a SegmentedControl.IconButton are drawn with.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import type { TooltipTriggerAttributes } from '../Tooltip/types.js';
	import { getSegmentedControlContext, type Segment } from './SegmentedControlContext.js';
	import type { SegmentedControlSegmentProps } from './types.js';

	let {
		content,
		label,
		visual,
		count,
		itemClass,
		class: className,
		'data-component': component,
		tooltip,
		selected,
		defaultSelected,
		disabled,
		'aria-disabled': ariaDisabled,
		onclick,
		...rest
	}: SegmentedControlSegmentProps = $props();

	const context = getSegmentedControlContext(untrack(() => component));
	const isDisabled = $derived(
		Boolean(disabled) || ariaDisabled === true || ariaDisabled === 'true'
	);

	const segment: Segment = {
		kind: 'segment',
		get value() {
			return rest.value;
		},
		get selected() {
			return selected;
		},
		get defaultSelected() {
			return defaultSelected;
		},
		get isDisabled() {
			return isDisabled;
		},
		get label() {
			return label;
		},
		get visual() {
			return visual;
		},
		get count() {
			return count;
		},
		choose(event) {
			if (isDisabled) return;
			context.parts.select(segment);
			// From the menu, it is an event of the item there, as Primer's is.
			onclick?.(event as Parameters<typeof onclick>[0]);
		}
	};
	const place = context.claimPlace(segment);
	// As Primer's, whose icon buttons have another than its buttons.
	const selectedMark = $derived(tooltip ? true : '');
	const isSelected = $derived(context.parts.isSelected(segment, place));
</script>

{#snippet button(trigger?: TooltipTriggerAttributes)}
	<button
		type="button"
		{...rest}
		{...trigger}
		aria-describedby={[rest['aria-describedby'], trigger?.['aria-describedby']]
			.filter(Boolean)
			.join(' ') || undefined}
		aria-pressed={isSelected}
		aria-disabled={isDisabled ? true : undefined}
		class={['Button', className]}
		onclick={segment.choose}
	>
		<span class="Content segmentedControl-content">{@render content()}</span>
	</button>
{/snippet}

<li
	class={['Item', itemClass]}
	data-selected={isSelected ? selectedMark : undefined}
	data-component={component}
	{@attach (item: Element) => context.parts.add(item, segment)}
>
	{#if tooltip}
		<Tooltip
			type={tooltip.isDescription ? 'description' : 'label'}
			text={tooltip.text}
			direction={tooltip.direction}
			children={button}
		/>
	{:else}
		{@render button()}
	{/if}
</li>

<style>
	.Item {
		position: relative;
		display: block;
		margin-top: -1px;
		margin-bottom: -1px;
		flex-grow: 1;

		&:not(:last-child) {
			margin-inline-end: 1px;

			&::after {
				position: absolute;
				top: var(--base-size-8);
				inset-inline-end: calc(-1 * var(--base-size-2));
				bottom: var(--base-size-8);
				width: 1px;
				content: '';
				background-color: var(--segmented-control-separator-color);
			}
		}

		&:first-child {
			margin-inline-start: -1px;
		}

		&:last-child {
			margin-inline-end: -1px;
		}
	}

	.Item:not(:last-child):has(+ :global([data-selected]))::after,
	/* account for a hidden divider in the default variant */
	.Item:not(:last-child):has(
			+ :global(:where([data-component='SegmentedControl.Divider']) + :where([data-selected]))
		)::after,
	.Item:not(:last-child):where([data-selected])::after {
		background-color: transparent;
	}

	.Button {
		width: 100%;
		height: 100%;
		padding: var(--segmented-control-button-bg-inset);
		font-family: inherit;
		font-size: inherit;
		font-weight: var(--base-text-weight-normal);
		color: var(--segmented-control-button-fgColor);
		cursor: pointer;
		background-color: transparent;
		border: 0;
		border-radius: var(--segmented-control-outer-radius);

		& :global(svg) {
			fill: var(--fgColor-muted);
			color: var(--fgColor-muted);
		}

		/* fallback :focus state */
		&:focus:not(:disabled) {
			outline: var(--base-size-2) solid var(--fgColor-accent);
			outline-offset: -1px;
			box-shadow: none;

			/* remove fallback :focus if :focus-visible is supported */
			&:not(:focus-visible) {
				outline: solid 1px transparent;
			}
		}

		/* default focus state */
		&:focus-visible:not(:disabled) {
			outline: var(--base-size-2) solid var(--fgColor-accent);
			outline-offset: -1px;
			box-shadow: none;
		}

		&[aria-disabled='true']:not([aria-pressed='true']) {
			cursor: not-allowed;
			color: var(--fgColor-disabled);
			background-color: transparent;

			& :global(svg) {
				fill: var(--fgColor-disabled);
				color: var(--fgColor-disabled);
			}
		}

		@media (pointer: coarse) {
			&::before {
				position: absolute;
				top: 50%;
				right: 0;
				left: 0;
				min-height: 44px;
				content: '';
				transform: translateY(-50%);
			}
		}
	}

	.IconButton {
		width: var(--segmented-control-icon-width, 32px);
	}

	.Content {
		display: flex;
		height: 100%;
		padding-inline: var(--segmented-control-content-padding);
		border: var(--segmented-control-content-border);
		background-color: transparent;
		transition: background-color var(--base-duration-200) var(--base-easing-easeInOut);
		/*
			innerRadius = outerRadius - distance/2
			https://stackoverflow.com/questions/2932146/math-problem-determine-the-corner-radius-of-an-inner-border-based-on-outer-corn
		*/
		border-radius: calc(var(--segmented-control-outer-radius) - 2px);
		align-items: center;
		justify-content: center;
	}

	.Button[aria-pressed='true'] {
		padding: 0;
		font-weight: var(--base-text-weight-semibold);
		color: var(--segmented-control-button-fgColor-selected);

		.Content {
			padding-inline: 12px;
			background-color: var(--segmented-control-button-bgColor-selected);
			outline: var(--segmented-control-button-outline-selected);
			outline-offset: -1px;
			anchor-name: --segmented-control-current-item;

			@supports not (anchor-name: --value) {
				border-color: var(--controlKnob-borderColor-rest);
				border-radius: var(--segmented-control-outer-radius);
			}
		}
	}

	.Button:not([aria-pressed='true'], [aria-disabled='true']) {
		&:hover .Content {
			background-color: var(--segmented-control-button-bgColor-hover);
		}

		&:active .Content {
			background-color: var(--controlTrack-bgColor-active);
		}
	}
</style>
