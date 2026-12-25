// What a ProgressBar tells the items inside it. Primer's tells them nothing.
import { createContext } from 'svelte';

/** What a ProgressBar tells the items inside it. */
export interface ProgressBarContext {
	/** Whether the items are animated. */
	readonly animated: boolean | undefined;
}

const [get, set, has] = createContext<ProgressBarContext>();

/** The ProgressBar a component is in, or none. */
export function getProgressBarContext(): ProgressBarContext | undefined {
	return has() ? get() : undefined;
}

/** Tells the items inside this component about the ProgressBar they are in. */
export const setProgressBarContext = set;
