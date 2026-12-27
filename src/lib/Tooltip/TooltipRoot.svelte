<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TooltipRoot in
	packages/react/src/TooltipV2/Tooltip.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- its `open` can be bound with `bind:open`. It opens and closes also where the app gives an `open`
	  without binding it, until the app gives another: `cancel()` in `onOpenChange`, or a binding that
	  refuses, keeps it as it is. Primer's then does only what the app says.
	- it opens, closes and is placed as said in useTooltip.svelte.ts.
-->
<!--
	@component
	A tooltip in parts: one Tooltip.Trigger and one Tooltip.Popup, anywhere inside it. It draws no
	element of its own.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { setTooltipContext, type PopupDetails } from './TooltipContext.js';
	import type { TooltipRootProps } from './types.js';
	import { useTooltip } from './useTooltip.svelte.js';

	let {
		children,
		id,
		open = $bindable(),
		defaultOpen = false,
		onOpenChange,
		delay = 'short',
		type = 'description',
		disabled = false
	}: TooltipRootProps = $props();

	const generatedId = $props.id();

	// Kept here as well, as an `open` that isn't bound is lost once the app spreads new props.
	let lastOpen = $state(untrack(() => defaultOpen));
	let popup = $state.raw<PopupDetails>();

	const tooltip = useTooltip({
		get id() {
			return popup?.id ?? generatedId;
		},
		get type() {
			return type;
		},
		get direction() {
			return popup?.direction ?? 's';
		},
		get delay() {
			return delay;
		},
		get disabled() {
			return disabled;
		},
		get hasContent() {
			return popup?.hasContent ?? false;
		},
		get onOpenChange() {
			return onOpenChange;
		},
		get open() {
			return open ?? lastOpen;
		},
		set open(next) {
			lastOpen = next;
			open = next;
		}
	});

	setTooltipContext({
		tooltip,
		get id() {
			return id;
		},
		generatedId,
		setPopup: (details) => (popup = details)
	});
</script>

{@render children?.()}
