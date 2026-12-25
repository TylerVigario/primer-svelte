<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the Item in
	packages/react/src/ProgressBar/ProgressBar.tsx, and its rules in ProgressBar.module.css, in
	github.com/primer/react.

	It leaves out the color --progress-bg gets on the page's root in forced colors, which never
	reaches an item, as each has its own.

	It departs from Primer only in that:
	- it is animated when the ProgressBar it is in is, where Primer's ProgressBar only animates the
	  item it draws itself. Its own data-animated comes first.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is ProgressBarItem, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	One of the filled in areas of a ProgressBar.
-->
<script lang="ts">
	import { getProgressBarContext } from './ProgressBarContext.js';
	import type { ProgressBarItemProps } from './types.js';

	let {
		progress,
		'aria-label': ariaLabel,
		'aria-valuenow': ariaValueNow,
		'aria-valuetext': ariaValueText,
		class: className,
		style,
		bg,
		children,
		ref = $bindable(),
		...rest
	}: ProgressBarItemProps = $props();

	const bar = getProgressBarContext();

	const progressAsNumber = $derived(
		typeof progress === 'string' ? parseInt(progress, 10) : progress
	);
	const cssVars = $derived.by(() => {
		const [color, emphasis] = (bg || 'success').split('.');
		return `--progress-width:${progress ? `${progress}%` : '0%'};--progress-bg:var(--bgColor-${color}-${emphasis || 'emphasis'})`;
	});
</script>

<span
	bind:this={ref}
	data-component="ProgressBar.Item"
	class={[className, 'ProgressBarItem']}
	data-animated={bar?.animated}
	{...rest}
	role="progressbar"
	aria-label={ariaLabel}
	style={style ? `${cssVars};${style}` : cssVars}
	aria-valuenow={ariaValueNow ??
		(progressAsNumber !== undefined && progressAsNumber >= 0 ? Math.round(progressAsNumber) : 0)}
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuetext={ariaValueText}
>
	{@render children?.()}
</span>

<style>
	/* See Skeleton/skeleton.module.css in Primer: a masked layer moved with `transform` so the compositor can run the shimmer */
	@keyframes shimmer {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(calc(200% / 3));
		}
	}

	.ProgressBarItem {
		/* these are passed from the component */
		--progress-width: ;
		--progress-bg: ;

		width: var(--progress-width);
		background-color: var(--progress-bg);

		@media (prefers-reduced-motion: no-preference) {
			&[data-animated='true'] {
				position: relative;
				overflow: hidden;
				/* The shimmer layer paints the background so the mask can move with it */
				background-color: transparent;
				isolation: isolate;

				&::before {
					position: absolute;
					top: 0;
					bottom: 0;
					left: -200%;
					z-index: -1;
					width: 300%;
					content: '';
					background-color: var(--progress-bg);
					mask-image: linear-gradient(75deg, #000 30%, rgb(0, 0, 0, 0.65) 80%);
					mask-size: calc(200% / 3) 100%;
					animation-name: shimmer;
					animation-duration: 1s;
					animation-iteration-count: infinite;
				}
			}
		}
	}

	@media (forced-colors: active) {
		.ProgressBarItem {
			forced-color-adjust: none;
		}
	}
</style>
