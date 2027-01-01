<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SegmentedControl/SegmentedControl.tsx and SegmentedControl.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- it takes a `value`, that of the selected segment, which can be bound with `bind:value`. Primer's has none,
	  as React has no two-way binding, and proposes one in its pull request 8956. Each choice hands its value
	  to the binding before onchange runs, and an unset binding takes that of the segment that is selected as
	  the control is drawn.
	- the segment that is selected stays so as others are added or removed before it. In a Primer's that keeps
	  that itself, the one that takes its place is selected then (primer/react issue 9613).
	- a control that keeps that itself, with an `onchange` or without, follows a `selected` that the app
	  changes. Primer's does only with an onChange, and is stuck on its first segment where it has one but no
	  segment has a `selected`.
	- onchange isn't called for a click on the segment that is selected, as Primer's documentation says. In
	  Primer's it is (issue 9615).
	- what a responsive `variant` or `fullWidth` says of a regular viewport holds for a wide one only where it
	  has nothing for that. In Primer's, a wide one can't be without its menu or have its labels then, and
	  never has its full width (issues 9617 and 9616). Nor is there a line beside the selected
	  segment on such a page, as there is after a regular `subtle` in Primer's (issue 9618).
	- as the viewport changes from one of a menu to one of segments or back, the focus goes to what is shown
	  in place of what had it (issue 9611), and the menu closes (issue 9612).
	- in the `subtle` variant, the selected segment has an outline in forced colors, such as a Windows contrast
	  theme. In Primer's it isn't to be told from the others there but by its weight (issue 9620).
	- what is behind the selected segment is at its new place at once as segments are added or removed. In
	  Primer's it slides there in Chrome, although it has code against that (issue 9614).
	- its menu is after its segments on the page, not before, so that it is first drawn with the one that is
	  selected. Only one of the two is shown.
	- its action is a snippet, and its onChange is onchange, as Svelte names its handlers.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
	- what differs in the `subtle` variant is in custom properties, which the parts read.
-->
<!--
	@component
	Picks one from a few choices that go together, which takes effect at once.

	```svelte
	<SegmentedControl aria-label="File view" bind:value={view}>
		<SegmentedControl.Button value="preview">Preview</SegmentedControl.Button>
		<SegmentedControl.Button value="raw">Raw</SegmentedControl.Button>
	</SegmentedControl>
	```
-->
<script lang="ts">
	import { tick } from 'svelte';
	import {
		getResponsiveAttributes,
		isResponsiveValue
	} from '../internal/utils/getResponsiveAttributes.js';
	import { warning } from '../internal/utils/warning.js';
	import type { SegmentedControlPart } from './SegmentedControlContext.js';
	import SegmentedControlMenu from './SegmentedControlMenu.svelte';
	import SegmentedControlSegments from './SegmentedControlSegments.svelte';
	import type { SegmentedControlProps } from './types.js';
	import { useSegments } from './useSegments.svelte.js';

	let {
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		children,
		action,
		fullWidth,
		onchange,
		size,
		value = $bindable(),
		variant = 'default',
		class: className,
		...rest
	}: SegmentedControlProps = $props();

	$effect(() => {
		warning(
			!ariaLabel && !labelledBy,
			'Use the `aria-label` or `aria-labelledby` prop to provide an accessible label for assistive technologies'
		);
	});

	let first = $state.raw<SegmentedControlPart[]>();
	const parts = useSegments({
		get value() {
			return value;
		},
		set value(next) {
			value = next;
		},
		get onchange() {
			return onchange;
		},
		get first() {
			return first;
		}
	});

	const hasMenu = $derived(
		isResponsiveValue(variant) && Object.values(variant).includes('dropdown')
	);
	const variantAttributes = $derived(getResponsiveAttributes('variant', variant));
	const widthAttributes = $derived(getResponsiveAttributes('full-width', fullWidth));

	let menuContainer = $state.raw<HTMLElement>();
	let menuButton = $state.raw<HTMLButtonElement | null>();
	let isMenuOpen = $state(false);

	// What has the focus in the group, or had it until it was hidden.
	let focused: Element | null = null;

	function handleFocusout(event: FocusEvent) {
		if ((event.target as Element).checkVisibility()) focused = null;
	}

	/**
	 * Hands the focus on from what is hidden by now to what is shown in place of it. A browser can have taken it
	 * off that by then, or have yet to.
	 */
	async function keepFocus() {
		if (!menuContainer) return;
		const { activeElement, body } = document;
		const hadFocus = focused !== null && (activeElement === focused || activeElement === body);
		if (menuContainer.checkVisibility()) {
			if (hadFocus) menuButton?.focus();
		} else if (isMenuOpen || (hadFocus && focused === menuButton)) {
			isMenuOpen = false;
			await tick();
			parts.selectedButton?.focus();
		}
	}
</script>

<svelte:window onresize={keepFocus} />

{#snippet segments()}
	<ul
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		class={['SegmentedControl', className]}
		{...widthAttributes}
		{...variantAttributes}
		data-size={size}
		{...rest}
		data-component="SegmentedControl"
		{@attach parts.follow}
	>
		<SegmentedControlSegments bind:first {parts} {children} />
	</ul>
{/snippet}

{#if hasMenu || action}
	<div
		class="DropdownGroup"
		data-size={size}
		{...widthAttributes}
		onfocusin={(event) => (focused = event.target as Element)}
		onfocusout={handleFocusout}
	>
		{@render segments()}
		{#if hasMenu}
			<div bind:this={menuContainer} class="DropdownContainer" {...variantAttributes}>
				<SegmentedControlMenu
					parts={parts.all}
					selected={parts.selected}
					{action}
					label={ariaLabel}
					{labelledBy}
					{size}
					bind:open={isMenuOpen}
					bind:button={menuButton}
				/>
			</div>
		{/if}
		{#if action}
			<div class="InlineAction" {...variantAttributes}>{@render action()}</div>
		{/if}
	</div>
{:else}
	{@render segments()}
{/if}

<style>
	.SegmentedControl {
		--segmented-control-icon-width: 32px;
		--segmented-control-outer-radius: var(--borderRadius-medium);
		--segmented-control-knob-display: block;
		--segmented-control-divider-display: none;
		--segmented-control-separator-color: var(--borderColor-default);
		--segmented-control-button-bg-inset: 4px;
		--segmented-control-button-fgColor: currentColor;
		--segmented-control-button-fgColor-selected: currentColor;
		--segmented-control-button-bgColor-hover: var(--controlTrack-bgColor-hover);
		--segmented-control-button-bgColor-selected: transparent;
		--segmented-control-button-outline-selected: none;
		--segmented-control-visual-gap: var(--base-size-4);
		--segmented-control-content-padding: 8px;
		--segmented-control-content-border: var(--borderWidth-thin) solid transparent;

		display: inline-flex;
		height: 32px;
		padding: 0;
		margin: 0;
		font-size: var(--text-body-size-medium);
		background-color: var(--controlTrack-bgColor-rest);
		border: var(--borderWidth-thin) solid var(--controlTrack-borderColor-rest, transparent);
		border-radius: var(--borderRadius-medium);
		position: relative;

		@supports not (anchor-name: --value) {
			--segmented-control-button-bgColor-selected: var(--controlKnob-bgColor-rest);
		}

		@supports (anchor-name: --value) {
			&::before {
				display: var(--segmented-control-knob-display);
				position-anchor: --segmented-control-current-item;
				content: '';
				position: absolute;
				inset: anchor(top) anchor(right) anchor(bottom) anchor(left);
				background-color: var(--controlKnob-bgColor-rest);
				border: var(--borderWidth-thin) solid var(--controlKnob-borderColor-rest);
				border-radius: var(--segmented-control-outer-radius);

				@media (prefers-reduced-motion: no-preference) {
					transition: inset var(--base-duration-200) var(--base-easing-easeInOut);
				}
			}

			&:global([data-disable-knob-transition])::before {
				transition: none;
			}
		}

		> :global([data-component='SegmentedControl.Divider']) {
			display: var(--segmented-control-divider-display);
			align-self: stretch;
			width: 1px;
			margin-block: var(--base-size-8);
			margin-inline-start: var(--base-size-8);
			margin-inline-end: calc(var(--base-size-8) - 1px);
			list-style: none;
			background-color: var(--borderColor-default);
		}

		/* Responsive full-width */
		&[data-full-width='true'] {
			display: flex;
			width: 100%;
			--segmented-control-icon-width: 100%;
		}

		@media (max-width: calc(48rem - 0.02px)) {
			&[data-full-width-narrow='true'] {
				display: flex;
				width: 100%;
				--segmented-control-icon-width: 100%;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-full-width-regular='true'] {
				display: flex;
				width: 100%;
				--segmented-control-icon-width: 100%;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-full-width-wide='true'],
			&[data-full-width-regular='true']:not([data-full-width-wide]) {
				display: flex;
				width: 100%;
				--segmented-control-icon-width: 100%;
			}
		}

		&:where([data-variant='subtle']) {
			background-color: transparent;
			border: 0;

			--segmented-control-outer-radius: var(--borderRadius-large);
			--segmented-control-knob-display: none;
			--segmented-control-divider-display: block;
			--segmented-control-separator-color: transparent;
			--segmented-control-button-bg-inset: 0;
			--segmented-control-button-fgColor: var(--fgColor-muted);
			--segmented-control-button-fgColor-selected: var(--fgColor-default);
			--segmented-control-button-bgColor-hover: var(--button-invisible-bgColor-hover);
			--segmented-control-button-bgColor-selected: var(--bgColor-muted);
			--segmented-control-button-outline-selected: 1px solid transparent;
			--segmented-control-content-padding: var(--base-size-12);
			--segmented-control-content-border: 0;
		}

		@media (max-width: calc(48rem - 0.02px)) {
			&:where([data-variant-narrow='subtle']) {
				background-color: transparent;
				border: 0;

				--segmented-control-outer-radius: var(--borderRadius-large);
				--segmented-control-knob-display: none;
				--segmented-control-divider-display: block;
				--segmented-control-separator-color: transparent;
				--segmented-control-button-bg-inset: 0;
				--segmented-control-button-fgColor: var(--fgColor-muted);
				--segmented-control-button-fgColor-selected: var(--fgColor-default);
				--segmented-control-button-bgColor-hover: var(--button-invisible-bgColor-hover);
				--segmented-control-button-bgColor-selected: var(--bgColor-muted);
				--segmented-control-button-outline-selected: 1px solid transparent;
				--segmented-control-content-padding: var(--base-size-12);
				--segmented-control-content-border: 0;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&:where([data-variant-regular='subtle']) {
				background-color: transparent;
				border: 0;

				--segmented-control-outer-radius: var(--borderRadius-large);
				--segmented-control-knob-display: none;
				--segmented-control-divider-display: block;
				--segmented-control-separator-color: transparent;
				--segmented-control-button-bg-inset: 0;
				--segmented-control-button-fgColor: var(--fgColor-muted);
				--segmented-control-button-fgColor-selected: var(--fgColor-default);
				--segmented-control-button-bgColor-hover: var(--button-invisible-bgColor-hover);
				--segmented-control-button-bgColor-selected: var(--bgColor-muted);
				--segmented-control-button-outline-selected: 1px solid transparent;
				--segmented-control-content-padding: var(--base-size-12);
				--segmented-control-content-border: 0;
			}
		}

		@media (min-width: 87.5rem) {
			&:where([data-variant-wide='subtle']),
			&:where([data-variant-regular='subtle']:not([data-variant-wide])) {
				background-color: transparent;
				border: 0;

				--segmented-control-outer-radius: var(--borderRadius-large);
				--segmented-control-knob-display: none;
				--segmented-control-divider-display: block;
				--segmented-control-separator-color: transparent;
				--segmented-control-button-bg-inset: 0;
				--segmented-control-button-fgColor: var(--fgColor-muted);
				--segmented-control-button-fgColor-selected: var(--fgColor-default);
				--segmented-control-button-bgColor-hover: var(--button-invisible-bgColor-hover);
				--segmented-control-button-bgColor-selected: var(--bgColor-muted);
				--segmented-control-button-outline-selected: 1px solid transparent;
				--segmented-control-content-padding: var(--base-size-12);
				--segmented-control-content-border: 0;
			}
		}

		/* Hide when dropdown variant is active */
		@media (max-width: calc(48rem - 0.02px)) {
			&[data-variant-narrow='dropdown'] {
				display: none;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-variant-regular='dropdown'] {
				display: none;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-variant-wide='dropdown'],
			&[data-variant-regular='dropdown']:not([data-variant-wide]) {
				display: none;
			}
		}

		@media (max-width: calc(48rem - 0.02px)) {
			&[data-variant-narrow='hideLabels'] {
				--segmented-control-visual-gap: 0;

				/* Only out of sight, as the label is still the name of its button */
				& :global(.Text) {
					position: absolute;
					width: 1px;
					height: 1px;
					overflow: hidden;
					clip-path: inset(50%);
					white-space: nowrap;
				}
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-variant-regular='hideLabels'] {
				--segmented-control-visual-gap: 0;

				/* Only out of sight, as the label is still the name of its button */
				& :global(.Text) {
					position: absolute;
					width: 1px;
					height: 1px;
					overflow: hidden;
					clip-path: inset(50%);
					white-space: nowrap;
				}
			}
		}

		@media (min-width: 87.5rem) {
			&[data-variant-wide='hideLabels'],
			&[data-variant-regular='hideLabels']:not([data-variant-wide]) {
				--segmented-control-visual-gap: 0;

				/* Only out of sight, as the label is still the name of its button */
				& :global(.Text) {
					position: absolute;
					width: 1px;
					height: 1px;
					overflow: hidden;
					clip-path: inset(50%);
					white-space: nowrap;
				}
			}
		}

		&:where([data-size='small']) {
			height: 28px;
			font-size: var(--text-body-size-small);
		}
	}

	.DropdownGroup {
		--segmented-control-action-size: 32px;
		--segmented-control-list-flex: 0 1 auto;

		display: inline-flex;
		align-items: center;
		gap: var(--base-size-4);

		&[data-full-width='true'] {
			width: 100%;

			--segmented-control-list-flex: 1 1 auto;
		}

		@media (max-width: calc(48rem - 0.02px)) {
			&[data-full-width-narrow='true'] {
				width: 100%;

				--segmented-control-list-flex: 1 1 auto;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-full-width-regular='true'] {
				width: 100%;

				--segmented-control-list-flex: 1 1 auto;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-full-width-wide='true'],
			&[data-full-width-regular='true']:not([data-full-width-wide]) {
				width: 100%;

				--segmented-control-list-flex: 1 1 auto;
			}
		}

		&[data-size='small'] {
			--segmented-control-action-size: 28px;
		}

		> .SegmentedControl {
			min-width: 0;
			flex: var(--segmented-control-list-flex);
		}
	}

	.InlineAction {
		display: flex;

		@media (max-width: calc(48rem - 0.02px)) {
			&[data-variant-narrow='dropdown'] {
				display: none;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-variant-regular='dropdown'] {
				display: none;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-variant-wide='dropdown'],
			&[data-variant-regular='dropdown']:not([data-variant-wide]) {
				display: none;
			}
		}
	}

	.DropdownContainer {
		display: none;

		/* Show when dropdown variant is active */
		@media (max-width: calc(48rem - 0.02px)) {
			&[data-variant-narrow='dropdown'] {
				display: block;
			}
		}

		@media (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
			&[data-variant-regular='dropdown'] {
				display: block;
			}
		}

		@media (min-width: 87.5rem) {
			&[data-variant-wide='dropdown'],
			&[data-variant-regular='dropdown']:not([data-variant-wide]) {
				display: block;
			}
		}
	}
</style>
