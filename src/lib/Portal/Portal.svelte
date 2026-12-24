<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Portal/Portal.tsx,
	in github.com/primer/react.

	It leaves out nothing.

	Svelte has nothing like React's createPortal, so it draws its children with mount. It departs from
	Primer in what follows from that:
	- a variable bound to an element among its children is set just after the effects of the component
	  that draws the Portal first run, where Primer's refs are set before.
	- an event among its children reaches the elements around where they are drawn, as the DOM has
	  it, and not those around the Portal, whose handlers React calls too.
-->
<!--
	@component
	Draws its children in a container elsewhere on the page, so that nothing around the Portal clips
	or covers them. Without a container of its own, they go at the end of the page's BaseStyles, or
	of its body. The server draws nothing.
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { getAllContexts, mount, unmount, untrack } from 'svelte';
	import PortalChildren from './PortalChildren.svelte';
	import { getPortalContext } from './PortalContext.js';
	import {
		DEFAULT_PORTAL_CONTAINER_NAME,
		ensureDefaultPortal,
		getPortalRoot
	} from './portalRoot.js';
	import type { PortalProps } from './types.js';

	let { children, onMount, containerName }: PortalProps = $props();

	const portalContext = getPortalContext();
	const context = getAllContexts();

	function createHost() {
		const div = document.createElement('div');
		div.setAttribute('data-component', 'Portal');
		// Portaled content should get their own stacking context so they don't interfere with each
		// other in unexpected ways. One should never find themselves tempted to change the zIndex to a
		// value other than "1".
		div.style.position = 'relative';
		div.style.zIndex = '1';
		return div;
	}

	// One element for the life of the Portal, so that a new container moves its children rather than
	// drawing them again.
	const host = BROWSER ? createHost() : undefined;
	const name = $derived(containerName ?? portalContext.portalContainerName);

	$effect(() => {
		if (!host) return;
		if (name === undefined) ensureDefaultPortal();
		const root = getPortalRoot(name ?? DEFAULT_PORTAL_CONTAINER_NAME);
		if (!root) {
			throw new Error(
				`Portal container '${name}' is not yet registered. Container must be registered with registerPortalRoot before use.`
			);
		}
		root.appendChild(host);
		return () => host.remove();
	});

	// After the effect above, so that the children are drawn on the page, where they can take focus.
	$effect(() => {
		if (!host) return;
		const drawn = mount(PortalChildren, {
			target: host,
			props: {
				get children() {
					return children;
				}
			},
			context
		});
		return () => void unmount(drawn);
	});

	$effect(() => {
		void name;
		untrack(() => onMount?.());
	});
</script>
