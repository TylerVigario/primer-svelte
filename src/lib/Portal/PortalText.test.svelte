<!-- A Portal holding a text node, as Primer's tests draw it, in a component that may set the context. -->
<script lang="ts">
	import Portal from './Portal.svelte';
	import { setPortalContext, type PortalContext } from './PortalContext.js';
	import type { PortalProps } from './types.js';

	let {
		text,
		portalContext,
		...props
	}: PortalProps & { text: string; portalContext?: PortalContext } = $props();

	// svelte-ignore state_referenced_locally
	if (portalContext) setPortalContext(portalContext);
</script>

<Portal {...props}>{text}</Portal>
