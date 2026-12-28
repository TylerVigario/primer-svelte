<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/TextInputInnerAction.tsx and TextInputInnerAction.module.css,
	in github.com/primer/react.

	It departs from Primer in that:
	- one with an icon can be named with aria-labelledby. Primer's is then blank, with no name
	  (primer/react issue 9397).
	- the tooltip of one with text is shown while the pointer or the focus is on it, and goes where
	  tooltipDirection says. Primer's is always shown, and below it (issue 9398).
	- one with text and an aria-label can be disabled. It then has no tooltip, as one with an icon.
	  Primer's throws in development (issue 9399).
	- a disabled one looks so while the pointer is on it too. Primer's then looks like any other
	  (issue 9400).
	- on a touch screen, one with an icon takes a touch as far above and below it as its input reaches.
	  Primer has the rule for that on what is in the button, where an icon can't have it (issue 9401).
	- its icon is a snippet, where Primer's is a component.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are TextInputAction and Invisible, where Primer's CSS modules give them hashed names,
	  and Svelte adds its scoping class.
-->
<!--
	@component
	A button in a TextInput, for something done to the input, such as emptying it.
-->
<script lang="ts">
	import Button from '../Button/Button.svelte';
	import IconButton from '../Button/IconButton.svelte';
	import { attachRef } from '../internal/utils/attachRef.js';
	import { warning } from '../internal/utils/warning.js';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import type { TooltipTriggerAttributes } from '../Tooltip/types.js';
	import type { TextInputActionProps } from './types.js';

	let {
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		tooltipDirection,
		children,
		icon,
		class: className,
		variant = 'invisible',
		ref = $bindable(),
		...rest
	}: TextInputActionProps = $props();

	const classes = $derived([{ Invisible: variant === 'invisible' }, className]);

	$effect.pre(() => {
		warning(
			!ariaLabel && !ariaLabelledBy && !children,
			'Use the `aria-label` prop to provide an accessible label for assistive technology'
		);
	});

	// Not a binding, as the button is another element once it has text, or a tooltip.
	const attachedRef = attachRef<HTMLButtonElement>((drawn) => (ref = drawn));
</script>

{#snippet textButton(trigger?: TooltipTriggerAttributes)}
	<Button
		{variant}
		type="button"
		class={classes}
		aria-labelledby={ariaLabelledBy}
		{children}
		{...rest}
		{...trigger}
		{...attachedRef}
		aria-describedby={[rest['aria-describedby'], trigger?.['aria-describedby']]
			.filter(Boolean)
			.join(' ') || undefined}
	/>
{/snippet}

<span class="TextInput-action TextInputAction" data-component="TextInput.Action">
	{#if icon && !children}
		<IconButton
			aria-label={ariaLabel as string}
			aria-labelledby={ariaLabelledBy}
			{tooltipDirection}
			{variant}
			type="button"
			{icon}
			size="small"
			class={classes}
			{...rest as object}
			{...attachedRef}
		/>
	{:else if ariaLabel && !rest.disabled}
		<Tooltip text={ariaLabel} direction={tooltipDirection} children={textButton} />
	{:else}
		{@render textButton()}
	{/if}
</span>

<style>
	.TextInputAction {
		margin-right: var(--base-size-4);
		margin-left: var(--base-size-4);
		line-height: 0;

		/* With less weight than the button's own rules for when it is hovered, pressed or disabled. */
		:global(button:where(.Invisible)) {
			position: relative;
			padding-top: var(--base-size-2);
			padding-right: var(--base-size-4);
			padding-bottom: var(--base-size-2);
			padding-left: var(--base-size-4);
			color: var(--fgColor-muted);
			background-color: transparent;

			&:global(:where(:not(:disabled)):hover),
			&:focus {
				color: var(--fgColor-default);
			}

			&[data-component='IconButton'] {
				width: var(--inner-action-size);
				height: var(--inner-action-size);
			}

			@media (pointer: coarse) {
				&::after {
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
	}
</style>
