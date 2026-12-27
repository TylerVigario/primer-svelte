<!--
	A tooltip in parts, whose trigger is in a box. `rendered` has its trigger drawn by `render`, `markup`
	is what its popup holds, `bound` is a binding of its open, and a trigger that is `fading` stays
	after it is gone, until a test ends its fade.
-->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { fade } from 'svelte/transition';
	import { Tooltip } from './index.js';
	import type {
		TooltipPopupProps,
		TooltipRootProps,
		TooltipTriggerRenderProps,
		TooltipTriggerState
	} from './types.js';

	let {
		root = {},
		bound,
		trigger = {},
		popup = {},
		rendered = false,
		fading = false,
		hasTrigger = true,
		markup = 'More',
		hasPopup = true
	}: {
		root?: Omit<TooltipRootProps, 'children'>;
		bound?: { get: () => boolean | undefined; set: (open: boolean | undefined) => void };
		trigger?: SvelteHTMLElements['button'];
		popup?: TooltipPopupProps;
		rendered?: boolean;
		fading?: boolean;
		hasTrigger?: boolean;
		markup?: string;
		hasPopup?: boolean;
	} = $props();
</script>

{#snippet parts()}
	<div>
		{#if rendered}
			<Tooltip.Trigger {...trigger}>
				Go
				{#snippet render(
					{ children, ...given }: TooltipTriggerRenderProps,
					{ open }: TooltipTriggerState
				)}
					<button {...given} id="rendered" data-state={open ? 'open' : 'closed'}>
						{@render children?.()}, rendered
					</button>
				{/snippet}
			</Tooltip.Trigger>
		{:else if fading}
			<Tooltip.Trigger>
				{#snippet render({ children, ...given }: TooltipTriggerRenderProps)}
					<button {...given} out:fade|global={{ duration: 60_000 }}>
						Go{@render children?.()}
					</button>
				{/snippet}
			</Tooltip.Trigger>
		{:else if hasTrigger}
			<Tooltip.Trigger {...trigger}>Go</Tooltip.Trigger>
		{/if}
	</div>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- The markup is the test's own. -->
	{#if hasPopup}<Tooltip.Popup {...popup}>{@html markup}</Tooltip.Popup>{/if}
{/snippet}

{#if bound}
	<Tooltip.Root {...root} bind:open={bound.get, bound.set}>{@render parts()}</Tooltip.Root>
{:else}
	<Tooltip.Root {...root}>{@render parts()}</Tooltip.Root>
{/if}
