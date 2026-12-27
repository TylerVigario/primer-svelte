<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the focus zone and the focus trap of
	packages/react/src/AnchoredOverlay/AnchoredOverlay.tsx, in github.com/primer/react.

	It is a component of its own to draw inside the overlay. Svelte then runs its effects once the
	overlay is seen, before which nothing in it takes the focus. Those of what draws the Portal can run
	earlier.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { useFocusTrap, type FocusTrapSettings } from '../internal/hooks/useFocusTrap.svelte.js';
	import { startFocusZone } from '../internal/utils/focusZone.js';
	import type { AnchoredOverlayFocusZoneSettings } from './types.js';

	interface Props {
		/** The overlay, once it has its place. */
		overlay: HTMLElement | null | undefined;
		trap: FocusTrapSettings;
		zone: AnchoredOverlayFocusZoneSettings | undefined;
		/** Whether a click outside has ended the trap, which then leaves the focus to the overlay. */
		isFree?: boolean;
	}

	let { overlay, trap, zone, isFree = $bindable() }: Props = $props();

	// Apart from the props, any of which would start it again as another one changes.
	const zoned = $derived(zone?.disabled ? undefined : overlay);
	const control = $derived(zone?.activeDescendantFocus ?? undefined);

	$effect(() => {
		if (!zoned) return;
		const container = zoned;
		const activeDescendantControl = control;
		return untrack(() => startFocusZone(container, { ...zone, activeDescendantControl }));
	});

	const focusTrap = useFocusTrap(
		() => overlay,
		() => trap
	);
	$effect(() => {
		isFree = focusTrap.isFree;
	});
</script>
