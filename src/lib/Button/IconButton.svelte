<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Button/IconButton.tsx,
	in github.com/primer/react.

	It leaves out a component as `as`, and the first version of Tooltip, which Primer has deprecated and
	this port hasn't.

	It departs from Primer as ButtonBase does, and in that:
	- its tooltip is closed while any popup of the button's is open. Primer's is only where aria-haspopup
	  is the string "true", and not true itself, or the kind of popup, such as "menu" or "dialog"
	  (primer/react issue 9344).
	- an empty `description` is none. Primer's button then has no name (issue 9345).
	- it takes an aria-label and an aria-labelledby together, which Primer's types don't, as a Tooltip
	  around it hands it the second.
-->
<!--
	@component
	A button with an icon in place of text. Its `aria-label` names it, and is shown in a tooltip.

	```svelte
	<IconButton aria-label="Search">
		{#snippet icon()}<SearchIcon />{/snippet}
	</IconButton>
	```
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { attachRef } from '../internal/utils/attachRef.js';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import { isTooltipTrigger } from '../Tooltip/TooltipContext.js';
	import type { TooltipTriggerAttributes } from '../Tooltip/types.js';
	import ButtonBase from './ButtonBase.svelte';
	import type { ButtonBaseProps, IconButtonProps } from './types.js';

	let {
		as,
		icon,
		'aria-label': ariaLabel,
		description,
		disabled,
		tooltipDirection,
		unsafeDisableTooltip = false,
		_privateDisableTooltip = false,
		keyshortcuts,
		keybindingHint,
		class: className,
		ref = $bindable(),
		...rest
	}: IconButtonProps<As> = $props();

	const attributes = $derived(rest as unknown as Omit<ButtonBaseProps, 'as' | 'ref'>);

	const isTrigger = isTooltipTrigger();
	const hasTooltip = $derived(!unsafeDisableTooltip && !disabled && ariaLabel && !isTrigger);

	const isOn = (value: unknown) => Boolean(value) && value !== 'false';
	const hasOpenPopup = $derived(
		isOn(attributes['aria-expanded']) && isOn(attributes['aria-haspopup'])
	);

	// Not a binding, as the button is another element once it has a tooltip, or none.
	const attachedRef = attachRef<HTMLElement>((drawn) => (ref = drawn as typeof ref));
</script>

{#snippet button(trigger?: TooltipTriggerAttributes)}
	<ButtonBase
		as={(as ?? 'button') as string}
		{icon}
		class={[className, 'IconButton']}
		data-component="IconButton"
		type="button"
		aria-label={trigger && !description ? undefined : ariaLabel}
		aria-keyshortcuts={keyshortcuts}
		{disabled}
		{...attributes}
		{...trigger}
		{...attachedRef}
		aria-describedby={[attributes['aria-describedby'], trigger?.['aria-describedby']]
			.filter(Boolean)
			.join(' ')}
	/>
{/snippet}

{#if hasTooltip}
	<Tooltip
		text={(description || ariaLabel) as string}
		type={description ? 'description' : 'label'}
		direction={tooltipDirection}
		keybindingHint={keybindingHint ?? keyshortcuts}
		_privateDisableTooltip={_privateDisableTooltip || hasOpenPopup}
		children={button}
	/>
{:else}
	{@render button()}
{/if}
