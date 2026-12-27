<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TooltipPopup in
	packages/react/src/TooltipV2/Tooltip.tsx, and Tooltip.module.css, in github.com/primer/react.

	It leaves out:
	- `render`. The element drawn takes any attribute and attachment, and `as` names another element.
	- what the stylesheet has for browsers without popovers, and an animation of a ::before it doesn't
	  have.

	It departs from Primer in that:
	- the space between its text and its shortcut follows the text's direction. Primer's is always on the
	  shortcut's left, so that in right-to-left text the two touch.
	- in right-to-left text too, one on the left of its trigger stays open as the pointer crosses to it.
	- the server draws its `popover`, which Primer's gets once it is on the page.
	- an `onmouseenter` or `onmouseleave` of the app's runs in a Tooltip too, which drops them in Primer.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are Tooltip, KeybindingHintContainer, HasTextBefore and HasMultipleHints, where
	  Primer's CSS modules give them hashed names, and Svelte adds its scoping class, which makes each
	  rule one class more specific.
-->
<!--
	@component
	What a tooltip shows. It is not for anything interactive.
-->
<script lang="ts" generics="As extends keyof HTMLElementTagNameMap = 'span'">
	import KeybindingHint from '../KeybindingHint/KeybindingHint.svelte';
	import { getAccessibleKeybindingHintString } from '../KeybindingHint/getAccessibleKeybindingHintString.js';
	import { getPlatform } from '../KeybindingHint/platform.js';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { warning } from '../internal/utils/warning.js';
	import { getKeybindingHints } from './keybindingHints.js';
	import { getTooltipContext } from './TooltipContext.js';
	import type { TooltipPopupProps } from './types.js';

	let {
		as,
		children,
		id,
		direction = 's',
		keybindingHint,
		class: className,
		style,
		ref = $bindable(),
		...rest
	}: TooltipPopupProps<As> = $props();

	const context = getTooltipContext('Tooltip.Popup');
	const { tooltip, setPopup } = context;
	const platform = getPlatform();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag: keyof HTMLElementTagNameMap = $derived(as ?? 'span');

	const hints = $derived(getKeybindingHints(keybindingHint));
	const popupId = $derived(context.id ?? id ?? context.generatedId);
	// With a shortcut, the id is on what holds the text and the names of the keys, without their symbols.
	const hasInnerId = $derived(hints.length > 0 && rest['aria-label'] === undefined);

	const role = $derived(tooltip.type === 'description' ? ('tooltip' as const) : undefined);

	// Svelte drops the space an element starts or ends with, unless an expression holds it.
	const or = ' or ';

	let popup: HTMLElement | null | undefined = $state();

	const interactive =
		'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])';

	// Tells the Tooltip.Root what it is, and whether what the app has it show is anything.
	$effect(() => {
		if (!setPopup || !popup) return;
		const drawn = popup;
		const tell = () =>
			setPopup({
				id: popupId,
				direction,
				hasContent:
					drawn.textContent.trim().length > 0 ||
					drawn.querySelector('img[alt]:not([alt=""]), svg') !== null
			});
		tell();
		warning(
			drawn.matches(interactive) || drawn.querySelector(interactive),
			'Tooltip.Popup must not contain interactive elements. Use Popover or AnchoredOverlay instead.'
		);
		const observer = new MutationObserver(tell);
		observer.observe(drawn, {
			childList: true,
			characterData: true,
			subtree: true,
			attributeFilter: ['alt']
		});
		return () => {
			observer.disconnect();
			setPopup(undefined);
		};
	});
</script>

<!-- No whitespace but where Primer has it. -->
<!-- prettier-ignore -->
<svelte:element
	this={tag}
	bind:this={() => popup, (drawn) => { popup = drawn; ref = drawn as typeof ref; }}
	popover="auto"
	class={['Tooltip', className]}
	{role}
	aria-hidden="true"
	data-direction={tooltip.isOpen ? tooltip.direction : direction}
	data-open={setPopup && tooltip.isOpen ? '' : undefined}
	data-component={setPopup ? 'Tooltip.Popup' : 'Tooltip'}
	id={hasInnerId ? undefined : popupId}
	style={[style, tooltip.style].filter(Boolean).join(';') || undefined}
	{...rest}
	{...setPopup ? {} : { role, 'aria-hidden': true }}
	{@attach tooltip.attachPopup}
>{#if hints.length > 0}<span id={hasInnerId ? popupId : undefined}>{@render children?.()}<VisuallyHidden>({hints.map((keys) => getAccessibleKeybindingHintString(keys, platform)).join(or)})</VisuallyHidden></span><span
	class={['KeybindingHintContainer', { HasTextBefore: children, HasMultipleHints: hints.length > 1 }]}
	aria-hidden="true"
	data-component="Tooltip.KeybindingHintContainer"
>{#each hints as keys, index (index)}{#if index > 0}{or}{/if}<KeybindingHint {keys} format="condensed" variant="onEmphasis" size="small" />{/each}</span>{:else}{@render children?.()}{/if}</svelte:element>

<style>
	/* Animation definition */
	@keyframes tooltip-appear {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	.Tooltip {
		/* Overriding the default popover styles */
		display: none;

		&[popover] {
			position: absolute;
			width: max-content;
			max-width: 250px;
			padding: var(--overlay-paddingBlock-condensed) var(--overlay-padding-condensed);
			margin: auto;

			/* for scrollbar */
			overflow: visible;
			clip: auto;
			font: var(--text-body-shorthand-small);
			color: var(--tooltip-fgColor);
			text-align: center;
			overflow-wrap: break-word;
			white-space: normal;
			background: var(--tooltip-bgColor);
			border: 0;
			border-radius: var(--borderRadius-medium);
			-webkit-font-smoothing: subpixel-antialiased;
			inset: var(--tooltip-top, auto) auto auto var(--tooltip-left, auto);
			text-wrap: balance;
		}

		&[popover]:popover-open {
			display: block;
		}

		@media (forced-colors: active) {
			outline: 1px solid transparent;
		}

		/* This is needed to keep the tooltip open when the user leaves the trigger element to hover tooltip */
		&::after {
			position: absolute;
			right: 0;
			left: 0;
			display: block;
			height: var(--overlay-offset);
			content: '';
		}

		/* South, East, Southeast, Southwest after */
		&[data-direction='n']::after,
		&[data-direction='ne']::after,
		&[data-direction='nw']::after {
			top: 100%;
		}

		&[data-direction='s']::after,
		&[data-direction='se']::after,
		&[data-direction='sw']::after {
			bottom: 100%;
		}

		&[data-direction='w']::after {
			right: auto;
			bottom: 0;
			left: 100%;
			width: 8px;
			height: 100%;
		}

		/* East before and after */
		&[data-direction='e']::after {
			right: 100%;
			bottom: 0;
			left: auto;
			width: 8px;
			height: 100%;
		}

		/* Only show animations if users don't have a preference for reduced motion */
		@media screen and (prefers-reduced-motion: no-preference) {
			&:popover-open {
				animation-name: tooltip-appear;
				animation-duration: 0.1s;
				animation-fill-mode: forwards;
				animation-timing-function: ease-in;
				animation-delay: 0s;
			}
		}
	}

	.KeybindingHintContainer.HasTextBefore {
		margin-inline-start: var(--base-size-6);
	}

	.KeybindingHintContainer.HasTextBefore.HasMultipleHints {
		margin-inline-start: var(--base-size-8);
	}
</style>
