import type { Snippet } from 'svelte';

export interface PortalProps {
	/** Called when this portal is added to the DOM */
	onMount?: () => void;
	/**
	 * Renders the portal children into the container registered with the given name (see
	 * `registerPortalRoot`). If omitted, children are rendered into the default portal root.
	 */
	containerName?: string;
	children?: Snippet;
}
