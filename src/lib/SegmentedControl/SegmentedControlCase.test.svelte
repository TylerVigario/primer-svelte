<!--
	Test page: a SegmentedControl as a case has it, with what the page has bound of it.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { ControlCase } from '../../testing/SegmentedControlMarkup.js';
	import { EyeIcon, PlusIcon } from '../octicons/index.js';
	import { SegmentedControl } from './index.js';
	import type { SegmentedControlProps } from './types.js';

	let { own, parts, action: its, value = $bindable() }: ControlCase & { value?: string } = $props();

	// Their own types go, as a case may be of any props.
	const Any = SegmentedControl as unknown as Component<SegmentedControlProps, object, 'value'>;
	const Button = SegmentedControl.Button as unknown as AnyComponent;
	const IconButton = SegmentedControl.IconButton as unknown as AnyComponent;
	const Action = SegmentedControl.Action as unknown as AnyComponent;
</script>

{#snippet icon()}<EyeIcon />{/snippet}
{#snippet plus()}<PlusIcon />{/snippet}
{#snippet action()}<Action icon={plus} {...its} />{/snippet}

{#snippet segments()}
	{#each parts as part, index ('text' in part ? part.text : index)}
		{#if 'divider' in part}
			<SegmentedControl.Divider {...part.divider} />
		{:else if part.isIcon}
			<IconButton aria-label={part.text} {icon} {...part.own} />
		{:else}
			<Button leadingVisual={part.visual ? icon : undefined} {...part.own}>{part.text}</Button>
		{/if}
	{/each}
{/snippet}

{#if own && 'value' in own}
	<Any {...own} action={its && action}>{@render segments()}</Any>
{:else}
	<Any {...own} action={its && action} bind:value>{@render segments()}</Any>
{/if}
