import PopoverImpl from './Popover.svelte';
import PopoverContent from './PopoverContent.svelte';

/** Primer's Popover, with its part as `Popover.Content`, as Primer exports it. */
export const Popover: typeof PopoverImpl & {
	Content: typeof PopoverContent;
} = Object.assign(PopoverImpl, { Content: PopoverContent });
