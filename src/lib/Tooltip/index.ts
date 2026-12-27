import TooltipImpl from './Tooltip.svelte';
import TooltipPopup from './TooltipPopup.svelte';
import TooltipRoot from './TooltipRoot.svelte';
import TooltipTrigger from './TooltipTrigger.svelte';

/**
 * Primer's Tooltip, with its parts as `Tooltip.Root`, `Tooltip.Trigger` and `Tooltip.Popup`, as Primer
 * exports it.
 */
export const Tooltip: typeof TooltipImpl & {
	Root: typeof TooltipRoot;
	Trigger: typeof TooltipTrigger;
	Popup: typeof TooltipPopup;
} = Object.assign(TooltipImpl, {
	Root: TooltipRoot,
	Trigger: TooltipTrigger,
	Popup: TooltipPopup
});
