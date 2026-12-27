<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TooltipTrigger in
	packages/react/src/TooltipV2/Tooltip.tsx, and .Trigger in Tooltip.module.css, in
	github.com/primer/react.

	It leaves out a component as `as`, as Svelte draws an element by its name, and an element as
	`render`, as Svelte has none to hand over. Its `render` draws a component.

	It departs from Primer in that:
	- its `render` is a snippet, where Primer's is a function.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is TooltipTrigger, where Primer's CSS modules give it a hashed name. Its rule is for the
	  whole page, as an element `render` draws has no scoping class of Svelte's.
-->
<!--
	@component
	The button a Tooltip.Popup names or describes.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'button'">
	import type { ClassValue, SvelteHTMLElements } from 'svelte/elements';
	import { attachRef } from '../internal/utils/attachRef.js';
	import { getTooltipContext, setTooltipTrigger } from './TooltipContext.js';
	import type { TooltipTriggerProps } from './types.js';

	let {
		as,
		render,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: TooltipTriggerProps<As> = $props();

	const { tooltip } = getTooltipContext('Tooltip.Trigger');
	setTooltipTrigger();

	const attachedRef = attachRef<HTMLElement>((drawn) => (ref = drawn as typeof ref));

	const tag = $derived(as ?? 'button');
	const attributes = $derived({
		'data-component': 'Tooltip.Trigger',
		...(tooltip.isOpen && { 'data-open': '' as const }),
		...tooltip.triggerAttributes,
		...attachedRef,
		...rest,
		class: ['TooltipTrigger', className as ClassValue]
	});
</script>

{#if render}
	{@render render({ ...attributes, children }, { open: tooltip.isOpen })}
{:else}
	<svelte:element this={tag} {...tag === 'button' ? { type: 'button' } : {}} {...attributes}>
		{@render children?.()}
	</svelte:element>
{/if}

<style>
	:global(.TooltipTrigger) {
		touch-action: manipulation;
	}
</style>
