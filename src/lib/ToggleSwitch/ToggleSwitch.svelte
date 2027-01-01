<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ToggleSwitch/ToggleSwitch.tsx and ToggleSwitch.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- its checked can be bound with `bind:checked`, where Primer takes it one way, as React has no two-way
	  binding. So a click turns it on or off whether the app changes `checked` or not. One that the app has to
	  agree to first is bound with functions, `bind:checked={() => isOn, (next) => …}`.
	- while it is disabled or loading, a click doesn't submit or reset its form. In Primer's, one with the
	  buttonType `submit` or `reset` does (primer/react issue 9627).
	- a click on the words beside it is a click on its button, so that it submits or resets its form too. In
	  Primer's, that only turns it on or off (issue 9628).
	- the delay before its loadingLabel starts anew each time it is loading. In Primer's, one that is loading
	  again within the delay has its label early (issue 9629).
	- each switch has an id of its own for its loadingLabel. In Primer's it is the same for all of them, so that
	  each is described by the label of the first one (its pull request 9158).
	- in right-to-left text, it is turned on towards the left, and its icons can be seen. In Primer's, they
	  are behind the knob (issue 9630). Its spinner is as far from the words there as in other text.
	- the words beside it are next to it, whichever side they are on, where Primer's are always at the right of
	  the room that the longer of the two takes (issue 9631).
	- it keeps its width where there is little room for the words beside it (issue 9632).
	- the words that aren't shown don't make what it is in scroll (issue 9633).
	- with a touch screen, it can be touched up to 44 pixels of height, which Primer's cuts off (issue 9634).
	- its ref is a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Turns a setting on or off, which takes effect at once.
-->
<script lang="ts">
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import AriaStatus from '../live-region/AriaStatus.svelte';
	import Spinner from '../Spinner/Spinner.svelte';
	import type { ToggleSwitchProps } from './types.js';

	let {
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		checked = $bindable(),
		defaultChecked,
		disabled,
		loading,
		onchange,
		onclick,
		buttonType = 'button',
		size = 'medium',
		statusLabelPosition = 'start',
		loadingLabelDelay = 2000,
		loadingLabel = 'Loading',
		class: className,
		buttonLabelOn = 'On',
		buttonLabelOff = 'Off',
		ref = $bindable(),
		...rest
	}: ToggleSwitchProps = $props();

	// The element for this component's own use: an unbound ref is lost once the app spreads new props.
	let button: HTMLButtonElement | null | undefined;

	// What it was last turned to, which it keeps while the app gives it no checked.
	// svelte-ignore state_referenced_locally
	let lastChecked = $state(Boolean(defaultChecked));
	const isOn = $derived(checked ?? lastChecked);
	const acceptsInteraction = $derived(!disabled && !loading);

	const handleClick: ToggleSwitchProps['onclick'] = (event) => {
		if (!acceptsInteraction) {
			event.preventDefault();
			return;
		}

		const next = !isOn;
		lastChecked = next;
		checked = next;
		onchange?.(next);
		onclick?.(event);
	};

	const loadingLabelId = $props.id();
	// Apart from the props, any of which would start the wait below again as another one changes.
	const isLoading = $derived(Boolean(loading));
	const delay = $derived(loadingLabelDelay);
	let isLoadingLabelShown = $state(false);

	$effect(() => {
		if (!isLoading) {
			isLoadingLabelShown = false;
			return;
		}

		const timer = setTimeout(() => (isLoadingLabelShown = true), delay);
		return () => clearTimeout(timer);
	});

	const isDescribed = $derived(isLoadingLabelShown || Boolean(describedBy));
	const iconSize = $derived(size === 'small' ? '12' : '16');
</script>

<div class={['ToggleSwitch', className]} data-status-label-position={statusLabelPosition} {...rest}>
	<VisuallyHidden>
		<AriaStatus id={loadingLabelId}>
			{isLoadingLabelShown ? loadingLabel : ''}
		</AriaStatus>
	</VisuallyHidden>

	{#if loading}
		<div class="LoadingSpinner" data-status-label-position={statusLabelPosition}>
			<Spinner size="small" srText={null} />
		</div>
	{/if}

	<span
		class="StatusText"
		data-size={size}
		data-disabled={!acceptsInteraction}
		aria-hidden="true"
		onclick={() => button?.click()}
	>
		<span class="StatusTextItem" data-hidden={!isOn}>{buttonLabelOn}</span>
		<span class="StatusTextItem" data-hidden={isOn}>{buttonLabelOff}</span>
	</span>

	<button
		bind:this={
			() => button,
			(drawn) => {
				button = drawn;
				ref = drawn;
			}
		}
		type={buttonType}
		class="SwitchButton"
		data-size={size}
		data-checked={isOn}
		data-disabled={!acceptsInteraction}
		onclick={handleClick}
		aria-labelledby={labelledBy}
		aria-describedby={isDescribed
			? [loadingLabelId, describedBy].filter(Boolean).join(' ')
			: undefined}
		aria-pressed={isOn}
		aria-disabled={!acceptsInteraction}
	>
		<div class="SwitchButtonContent" aria-hidden="true">
			<div
				class="IconContainer LineIconContainer"
				data-checked={isOn}
				data-disabled={!acceptsInteraction}
			>
				<svg
					aria-hidden="true"
					width={iconSize}
					height={iconSize}
					viewBox="0 0 16 16"
					fill="currentColor"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						fill-rule="evenodd"
						d="M8 2a.75.75 0 0 1 .75.75v11.5a.75.75 0 0 1-1.5 0V2.75A.75.75 0 0 1 8 2Z"
					/>
				</svg>
			</div>
			<div
				class="IconContainer CircleIconContainer"
				data-checked={isOn}
				data-disabled={!acceptsInteraction}
			>
				<svg
					aria-hidden="true"
					width={iconSize}
					height={iconSize}
					viewBox="0 0 16 16"
					fill="currentColor"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						fill-rule="evenodd"
						d="M8 12.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12Z"
					/>
				</svg>
			</div>
		</div>
		<div
			class="ToggleKnob"
			data-checked={isOn}
			data-disabled={!acceptsInteraction}
			aria-hidden="true"
		></div>
	</button>
</div>

<style>
	.ToggleSwitch {
		--toggleSwitch-transition-duration: 80ms;
		--toggleSwitch-transition-easing: cubic-bezier(0.5, 1, 0.89, 1);

		display: inline-flex;
		align-items: center;
	}

	.ToggleSwitch:where([data-status-label-position='start']) {
		flex-direction: row;
	}

	.ToggleSwitch:where([data-status-label-position='end']) {
		flex-direction: row-reverse;
	}

	.LoadingSpinner {
		display: inline-flex;
	}

	.LoadingSpinner:where([data-status-label-position='end']) {
		margin-inline-end: 0;
		margin-inline-start: var(--base-size-8);
	}

	.StatusText {
		margin-left: var(--base-size-8);
		margin-right: var(--base-size-8);
		position: relative;
		color: var(--fgColor-default);
		font-size: var(--text-body-size-medium);
		cursor: pointer;
	}

	.StatusText:where([data-disabled='true']) {
		cursor: not-allowed;
		color: var(--fgColor-muted);
	}

	.StatusText:where([data-size='small']) {
		font-size: var(--text-body-size-small);
	}

	.StatusText:where([data-size='medium']) {
		font-size: var(--text-body-size-medium);
	}

	.StatusTextItem {
		display: block;
		text-align: end;
	}

	.ToggleSwitch:where([data-status-label-position='end']) .StatusTextItem {
		text-align: start;
	}

	.StatusTextItem:where([data-hidden='true']) {
		visibility: hidden;
		height: 0;
		/* Unlike hidden, clip leaves the baseline of the text where it is. */
		overflow: clip;
	}

	.SwitchButton {
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		appearance: none;
		text-decoration: none;
		padding: 0;
		transition-property: background-color, border-color;
		transition-duration: var(--toggleSwitch-transition-duration);
		transition-timing-function: var(--toggleSwitch-transition-easing);
		border-radius: var(--borderRadius-default);
		border-style: solid;
		border-width: var(--borderWidth-thin);
		display: block;
		flex-shrink: 0;
		position: relative;

		/* Default medium size */
		height: 32px;
		width: 64px;

		/* Focus styles */
		&:focus-visible {
			outline: var(--focus-outline);
			outline-offset: 3px;
		}

		&:focus:not(:focus-visible) {
			outline: solid 1px transparent;
		}

		/* Touch device support */
		@media (pointer: coarse) {
			&::before {
				content: '';
				position: absolute;
				left: 0;
				right: 0;
				transform: translateY(-50%);
				top: 50%;
				min-height: 44px;
			}
		}

		/* Reduced motion support */
		@media (prefers-reduced-motion) {
			transition: none;
		}
	}

	/* Size variants */
	.SwitchButton:where([data-size='small']) {
		height: 24px;
		width: 48px;
	}

	/* State variants */
	.SwitchButton:where([data-disabled='true']) {
		background-color: var(
			--controlTrack-bgColor-disabled,
			var(--color-switch-track-disabled-bg, #8c959f)
		);
		border-color: transparent;
		cursor: not-allowed;
		transition-property: none;

		@media (forced-colors: active) {
			border-color: GrayText;
		}
	}

	.SwitchButton:where([data-checked='false']:not([data-disabled='true'])) {
		background-color: var(--controlTrack-bgColor-rest, var(--color-switch-track-bg, #eaeef2));
		border-color: var(--controlTrack-borderColor-rest);
	}

	.SwitchButton:where([data-checked='false']:not([data-disabled='true']):hover),
	.SwitchButton:where([data-checked='false']:not([data-disabled='true']):focus-visible) {
		background-color: var(
			--controlTrack-bgColor-hover,
			var(--color-switch-track-hover-bg, hsl(210deg, 24%, 90%, 1))
		);
	}

	.SwitchButton:where([data-checked='false']:not([data-disabled='true']):active),
	.SwitchButton:where([data-checked='false']:not([data-disabled='true']):active:focus-visible) {
		background-color: var(
			--controlTrack-bgColor-active,
			var(--color-switch-track-active-bg, hsl(210deg, 24%, 88%, 1))
		);
	}

	.SwitchButton:where([data-checked='true']:not([data-disabled='true'])) {
		background-color: var(
			--control-checked-bgColor-rest,
			var(--color-switch-track-checked-bg, #0969da)
		);
		border-color: var(--control-checked-borderColor-rest, transparent);
	}

	.SwitchButton:where([data-checked='true']:not([data-disabled='true']):hover),
	.SwitchButton:where([data-checked='true']:not([data-disabled='true']):focus-visible) {
		background-color: var(
			--control-checked-bgColor-hover,
			var(--color-switch-track-checked-hover-bg, #0860ca)
		);
	}

	.SwitchButton:where([data-checked='true']:not([data-disabled='true']):active),
	.SwitchButton:where([data-checked='true']:not([data-disabled='true']):active:focus-visible) {
		background-color: var(
			--control-checked-bgColor-active,
			var(--color-switch-track-checked-active-bg, #0757ba)
		);
	}

	.SwitchButtonContent {
		display: flex;
		align-items: center;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	/* It and the knob are moved by where they start, not by a transform, which has no side for the text's. */
	.IconContainer {
		position: relative;
		flex-grow: 1;
		flex-shrink: 0;
		flex-basis: 50%;
		line-height: 0;
		transition-property: inset-inline-start;
		transition-duration: var(--toggleSwitch-transition-duration);
		transition-timing-function: var(--toggleSwitch-transition-easing);

		@media (prefers-reduced-motion) {
			transition: none;
		}
	}

	.LineIconContainer {
		color: var(--control-checked-fgColor-rest, var(--color-switch-track-checked-fg, #fff));
	}

	.LineIconContainer:where([data-disabled='true']) {
		color: var(
			--control-checked-fgColor-disabled,
			var(--color-switch-track-checked-disabled-fg, #fff)
		);
	}

	.LineIconContainer:where([data-checked='true']) {
		inset-inline-start: 0;
	}

	.LineIconContainer:where([data-checked='false']) {
		inset-inline-start: -50%;
	}

	.CircleIconContainer {
		color: var(--controlTrack-fgColor-rest, var(--color-switch-track-fg, #656d76));
	}

	.CircleIconContainer:where([data-disabled='true']) {
		color: var(--controlTrack-fgColor-disabled, var(--color-switch-track-disabled-fg, #fff));
	}

	.CircleIconContainer:where([data-checked='true']) {
		inset-inline-start: 50%;
	}

	.CircleIconContainer:where([data-checked='false']) {
		inset-inline-start: 0;
	}

	.ToggleKnob {
		background-color: var(--controlKnob-bgColor-rest, var(--color-switch-knob-bg, #fff));
		border-width: var(--borderWidth-thin);
		border-style: solid;
		border-color: var(--controlKnob-borderColor-rest, var(--color-switch-knob-border, #858f99));
		/* Use calc to account for 1px border around the control */
		border-radius: calc(var(--borderRadius-default) - var(--borderWidth-thick));
		width: 50%;
		position: absolute;
		top: 1px;
		bottom: 1px;
		inset-inline-start: 1px;
		transition-property: inset-inline-start;
		transition-duration: var(--toggleSwitch-transition-duration);
		transition-timing-function: var(--toggleSwitch-transition-easing);
		z-index: 1;

		@media (prefers-reduced-motion) {
			transition: none;
		}
	}

	.ToggleKnob:where([data-checked='true']) {
		inset-inline-start: calc(50% - 1px);
		border-color: var(
			--controlKnob-borderColor-checked,
			var(--color-switch-knob-checked-border, #0969da)
		);
	}

	.ToggleKnob:where([data-disabled='true']) {
		background-color: var(--controlKnob-bgColor-disabled);
		border-color: var(
			--controlTrack-bgColor-disabled,
			var(--color-switch-track-disabled-bg, #8c959f)
		);

		@media (forced-colors: active) {
			color: GrayText;
		}
	}
</style>
