<!--
	Test page: an IconButton in what `shown` names. A Tooltip, a Tooltip.Trigger that draws it, or a
	Tooltip.Root whose trigger is another button. By itself, `told` is told of its ref.
-->
<script lang="ts">
	import SearchIcon from '../octicons/__generated__/SearchIcon.svelte';
	import { Tooltip } from '../Tooltip/index.js';
	import type { TooltipTriggerAttributes, TooltipTriggerRenderProps } from '../Tooltip/types.js';
	import IconButton from './IconButton.svelte';

	let {
		shown = 'alone',
		unsafeDisableTooltip,
		told
	}: {
		shown?: 'alone' | 'tooltip' | 'trigger' | 'beside';
		unsafeDisableTooltip?: boolean;
		told?: (ref: HTMLElement | null | undefined) => void;
	} = $props();

	let ref = $state<HTMLButtonElement | null>();
	$effect(() => told?.(ref));
</script>

{#snippet icon()}<SearchIcon />{/snippet}

{#if shown === 'alone'}
	<IconButton {icon} aria-label="Search" {unsafeDisableTooltip} bind:ref />
{:else if shown === 'tooltip'}
	<Tooltip text="Finds a food">
		{#snippet children(trigger: TooltipTriggerAttributes)}
			<IconButton {icon} aria-label="Search" {...trigger} />
		{/snippet}
	</Tooltip>
{:else}
	<Tooltip.Root>
		{#if shown === 'trigger'}
			<Tooltip.Trigger>
				{#snippet render(trigger: TooltipTriggerRenderProps)}
					<IconButton {...trigger} {icon} aria-label="Search" />
				{/snippet}
			</Tooltip.Trigger>
		{:else}
			<Tooltip.Trigger>Other</Tooltip.Trigger>
			<IconButton {icon} aria-label="Search" />
		{/if}
		<Tooltip.Popup>Finds a food</Tooltip.Popup>
	</Tooltip.Root>
{/if}
