import { DEFAULT_PORTAL_CONTAINER_NAME, ensureDefaultPortal, getPortalRoot } from './portalRoot.js';

/** The container registered under a name, or without one the default, which it makes if there is none. */
export function findPortalRoot(name: string | undefined): Element {
	if (name === undefined) ensureDefaultPortal();
	const root = getPortalRoot(name ?? DEFAULT_PORTAL_CONTAINER_NAME);
	if (!root) {
		throw new Error(
			`Portal container '${name}' is not yet registered. Container must be registered with registerPortalRoot before use.`
		);
	}
	return root;
}
