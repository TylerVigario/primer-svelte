import type { TooltipKeybindingHint } from './types.js';

/** The shortcuts given, without empty ones. */
export function getKeybindingHints(keybindingHint: TooltipKeybindingHint | undefined) {
	return [keybindingHint ?? []].flat().filter((keys) => keys.trim().length > 0);
}
