<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ProgressBar/ProgressBar.tsx and ProgressBar.module.css, in
	github.com/primer/react.

	It leaves out the color the track gets on the page's root in forced colors, which the theme's own
	always overrides.

	It departs from Primer in that:
	- its aria-labelledby and aria-describedby go to the item it draws itself, as its aria-label does.
	  Primer's go to the span around the item, which has no role, so the progress bar has no name.
	- its animated reaches the items it is given too, where Primer's reaches only the one it draws
	  itself.
	- it draws an item itself only when it is given no children, where Primer also does when they come
	  to nothing, such as an if that draws none. A Svelte component can't look at its children.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is ProgressBarContainer, where Primer's CSS modules give it a hashed name, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	How far along something is, as a bar that fills up, or how several things share a whole, with a
	`ProgressBar.Item` for each.
-->
<script lang="ts">
	import { setProgressBarContext } from './ProgressBarContext.js';
	import ProgressBarItem from './ProgressBarItem.svelte';
	import type { ProgressBarProps } from './types.js';

	let {
		animated,
		progress,
		bg = 'success.emphasis',
		barSize = 'default',
		children,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		'aria-describedby': ariaDescribedBy,
		'aria-valuenow': ariaValueNow,
		'aria-valuetext': ariaValueText,
		class: className,
		inline,
		ref = $bindable(),
		...rest
	}: ProgressBarProps = $props();

	setProgressBarContext({
		get animated() {
			return animated;
		}
	});

	const items = $derived.by(() => {
		if (children && progress) {
			throw new Error('You should pass `progress` or children, not both.');
		}
		return children;
	});
</script>

<span
	bind:this={ref}
	data-component="ProgressBar"
	class={[className, 'ProgressBarContainer']}
	data-progress-display={inline ? 'inline' : 'block'}
	data-progress-bar-size={barSize}
	aria-labelledby={items ? ariaLabelledBy : undefined}
	aria-describedby={items ? ariaDescribedBy : undefined}
	{...rest}
>
	{#if items}
		{@render items()}
	{:else}
		<ProgressBarItem
			{progress}
			aria-label={ariaLabel}
			aria-labelledby={ariaLabelledBy}
			aria-describedby={ariaDescribedBy}
			aria-valuenow={ariaValueNow}
			aria-valuetext={ariaValueText}
			{bg}
		/>
	{/if}
</span>

<style>
	.ProgressBarContainer {
		display: flex;
		overflow: hidden;
		background-color: var(--progressBar-track-bgColor);
		border-radius: var(--borderRadius-small);
		gap: 2px;
		outline: solid 1px var(--progressBar-track-borderColor);
		outline-offset: -1px;

		&:where([data-progress-display='inline']) {
			display: inline-flex;
		}

		&:where([data-progress-bar-size='default']) {
			height: 8px;
		}

		&:where([data-progress-bar-size='small']) {
			height: 5px;
		}

		&:where([data-progress-bar-size='large']) {
			height: 10px;
		}
	}

	@media (forced-colors: active) {
		.ProgressBarContainer {
			forced-color-adjust: none;
		}
	}
</style>
