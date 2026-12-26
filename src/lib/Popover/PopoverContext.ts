// What a Popover tells the Popover.Content inside it.
import { createContext } from 'svelte';
import type { PopoverCaret } from './types.js';

export interface PopoverContext {
	readonly open: boolean;
	readonly caret: PopoverCaret;
}

const [get, set, has] = createContext<PopoverContext>();

/** The Popover a component is in, or none. */
export function getPopoverContext(): PopoverContext | undefined {
	return has() ? get() : undefined;
}

export const setPopoverContext = set;
