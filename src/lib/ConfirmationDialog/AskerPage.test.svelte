<!-- A page with an Asker for as long as `isHere`, in a dialog or in a dark part of the page. -->
<script lang="ts">
	import { setContext } from 'svelte';
	import { Dialog } from '../Dialog/index.js';
	import { setPortalContext } from '../Portal/PortalContext.js';
	import { registerPortalRoot } from '../Portal/portalRoot.js';
	import type { AskerProps } from '../../testing/AskerProps.js';
	import Asker from './Asker.test.svelte';

	let {
		isHere = true,
		isInDialog = false,
		isDark = false,
		isLost = false,
		...rest
	}: AskerProps & {
		isHere?: boolean;
		isInDialog?: boolean;
		isDark?: boolean;
		/** Whether its overlays go in a container that there isn't. */
		isLost?: boolean;
	} = $props();

	setContext('note', 'as noted');
	// svelte-ignore state_referenced_locally
	if (isDark) setPortalContext({ portalContainerName: 'dark' });
	// svelte-ignore state_referenced_locally
	if (isLost) setPortalContext({ portalContainerName: 'lost' });
</script>

{#if isHere && isInDialog}
	<Dialog title="Branches" onClose={() => {}}><Asker {...rest} /></Dialog>
{:else if isHere}
	<Asker {...rest} />
{:else}
	Another page
{/if}

{#if isDark}
	<div
		id="dark"
		dir="rtl"
		data-color-mode="dark"
		data-light-theme="light"
		data-dark-theme="dark"
		{@attach (dark: HTMLElement) => registerPortalRoot(dark, 'dark')}
	></div>
{/if}
