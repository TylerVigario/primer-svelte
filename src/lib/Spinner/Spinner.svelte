<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Spinner/Spinner.tsx and Spinner.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- it is drawn at once when its delay is taken away while it waits, where Primer's is never drawn.
	- Svelte adds its scoping class to the span and the svg, and scopes the name of the keyframes.
	- The animation delay that keeps every spinner turning in step is set with a style directive,
	  which Svelte applies through the CSSOM, not the style attribute. So a Content Security Policy
	  that refuses inline styles doesn't refuse it. Drawn on the server, a spinner has no delay, as
	  Primer's has none until it knows the reader's motion preference.
-->
<!--
	@component
	Shows that something is loading. Screen readers say "Loading", or `srText`, unless `srText` is
	null.
-->
<script module lang="ts">
	const ANIMATION_DURATION_MS = 1000;

	const sizeMap = {
		small: '16px',
		medium: '32px',
		large: '64px'
	};

	// A negative animation delay that puts every spinner at the same angle, whenever it was drawn:
	// each one reads the same clock, and CSS keeps them in step from there.
	function computeSyncDelay() {
		const now = typeof performance !== 'undefined' ? performance.now() : 0;
		return -(now % ANIMATION_DURATION_MS);
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.svelte';
	import type { SpinnerProps } from './types.js';

	let {
		size: sizeKey = 'medium',
		srText = 'Loading',
		'aria-label': ariaLabel,
		class: className,
		style,
		delay = false,
		...props
	}: SpinnerProps = $props();

	const noMotionPreference = new MediaQuery('(prefers-reduced-motion: no-preference)', false);
	const size = $derived(sizeMap[sizeKey]);
	const hasHiddenLabel = $derived(srText !== null && ariaLabel === undefined);
	const labelId = $props.id();

	// Once it is drawn it stays, whatever its delay becomes.
	let isVisible = $state(untrack(() => !delay));
	let syncDelay = $state(untrack(() => (delay ? 0 : computeSyncDelay())));

	$effect(() => {
		const show = () => {
			isVisible = true;
			syncDelay = computeSyncDelay();
		};

		if (!delay) {
			// Primer's does nothing here, so one that was waiting is never drawn.
			if (!untrack(() => isVisible)) show();
			return;
		}

		const delayDuration = typeof delay === 'number' ? delay : delay === 'short' ? 300 : 1000;
		const timeoutId = setTimeout(show, delayDuration);

		return () => clearTimeout(timeoutId);
	});
</script>

{#if isVisible}
	<!-- inline-flex removes the extra line height -->
	<span class="Box" data-component="Spinner">
		<svg
			height={size}
			width={size}
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
			aria-label={ariaLabel ?? undefined}
			aria-labelledby={hasHiddenLabel ? labelId : undefined}
			class={[className, 'SpinnerAnimation']}
			{style}
			style:animation-delay={noMotionPreference.current ? `${syncDelay}ms` : undefined}
			{...props}
		>
			<circle
				cx="8"
				cy="8"
				r="7"
				stroke="currentColor"
				stroke-opacity="0.25"
				stroke-width="2"
				vector-effect="non-scaling-stroke"
			/>
			<path
				d="M15 8a7.002 7.002 0 00-7-7"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				vector-effect="non-scaling-stroke"
			/>
		</svg>
		{#if hasHiddenLabel}<VisuallyHidden id={labelId}>{srText}</VisuallyHidden>{/if}
	</span>
{/if}

<style>
	.Box {
		display: inline-flex;
	}

	@keyframes rotate-keyframes {
		100% {
			transform: rotate(360deg);
		}
	}

	.SpinnerAnimation {
		animation: rotate-keyframes var(--base-duration-1000) var(--base-easing-linear) infinite;
	}
</style>
