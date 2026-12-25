<!--
	A Details whose `open` is bound, with buttons in it, one of which removes itself, a Details and a
	details of the page's own in it, and buttons outside of it that open and close it.
-->
<script lang="ts">
	import { Details } from './index.js';
	import type { DetailsProps } from './types.js';

	let {
		start,
		heard,
		...props
	}: Omit<DetailsProps, 'open' | 'ontoggle' | 'children' | 'ref'> & {
		start?: boolean;
		/** Called as its ontoggle is, with whether it is open and what the app was told. */
		heard?: (isOpen: boolean, told: boolean | undefined) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let open = $state(start);
	let removable = $state(true);

	const ontoggle: DetailsProps['ontoggle'] = (event) => heard?.(event.currentTarget.open, open);
</script>

<Details bind:open {...props} {ontoggle} data-testid="details">
	<Details.Summary>{open ? 'Open' : 'Closed'}</Details.Summary>
	<button>Inside</button>
	{#if removable}<button onclick={() => (removable = false)}>Remove me</button>{/if}
	<Details data-testid="inner" open>
		<Details.Summary>Inner summary</Details.Summary>
		<button>Inside the inner</button>
	</Details>
	<details><summary data-testid="plain">The page's own</summary></details>
</Details>
<button onclick={() => (open = true)}>Open it</button>
<button onclick={() => (open = false)}>Close it</button>
<p data-testid="told">{String(open)}</p>
