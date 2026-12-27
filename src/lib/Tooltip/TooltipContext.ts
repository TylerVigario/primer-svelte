// What a Tooltip, or a Tooltip.Root, tells the parts inside it.
import { createContext } from 'svelte';
import type { TooltipDirection } from './types.js';
import type { useTooltip } from './useTooltip.svelte.js';

/** What a Tooltip.Popup tells its Tooltip.Root once it is on the page. */
export interface PopupDetails {
	id: string;
	direction: TooltipDirection;
	/** Whether it has anything to show. */
	hasContent: boolean;
}

export interface TooltipContext {
	readonly tooltip: ReturnType<typeof useTooltip>;
	/** The id the app gave the whole tooltip, if any. */
	readonly id: string | undefined;
	readonly generatedId: string;
	/** Tells a Tooltip.Root of its popup, or that it is gone. A Tooltip knows its own. */
	setPopup?: (popup: PopupDetails | undefined) => void;
}

const [get, set, has] = createContext<TooltipContext>();

/** The tooltip a part of this name is in. */
export function getTooltipContext(part: string): TooltipContext {
	if (!has()) throw new Error(`${part} must be used within Tooltip.Root.`);
	return get();
}

export const setTooltipContext = set;
