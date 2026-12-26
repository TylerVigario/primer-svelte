// What a pane or sidebar being resized tells the PageLayout it is in.
import { createContext } from 'svelte';

export interface PageLayoutContext {
	/** Whether a pane is being resized, which keeps the content beside it still. */
	paneDragging: boolean;
	/** Whether the sidebar is being resized, which keeps the rest of the layout still. */
	sidebarDragging: boolean;
}

const [get, set, has] = createContext<PageLayoutContext>();

/** The PageLayout a component is in, or none. */
export function getPageLayoutContext(): PageLayoutContext | undefined {
	return has() ? get() : undefined;
}

export const setPageLayoutContext = set;
