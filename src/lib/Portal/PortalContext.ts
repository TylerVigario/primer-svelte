// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/Portal/PortalContext.ts, in github.com/primer/react.
//
// It departs from Primer only in that a component sets the context with setPortalContext, where
// Primer's is given to PortalContext.Provider.
import { createContext } from 'svelte';

/** Where the Portals in a component are drawn. */
export interface PortalContext {
	/** The name of the container registered for them with `registerPortalRoot`. */
	portalContainerName?: string;
}

const [get, set, has] = createContext<PortalContext>();

/** What a Portal is told of where to be drawn, or, as in Primer, nothing. */
export function getPortalContext(): PortalContext {
	return has() ? get() : {};
}

/**
 * Sends every Portal inside the component that calls it to the container of a name, unless the
 * Portal names its own. Call it in the component's script. To change the name later, give it a
 * getter: `setPortalContext({ get portalContainerName() { return name; } })`.
 */
export function setPortalContext(context: PortalContext): void {
	set(context);
}
