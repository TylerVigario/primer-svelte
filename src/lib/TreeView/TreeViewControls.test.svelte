<!-- A TreeView with controls in its items, which are the app's. -->
<script lang="ts">
	import { TreeView } from './index.js';

	let {
		hasLate = false,
		href,
		onpress,
		onExpandedChange
	}: {
		hasLate?: boolean;
		href?: string;
		onpress?: () => void;
		onExpandedChange?: (isExpanded: boolean) => void;
	} = $props();
</script>

<button>before</button>
<TreeView aria-label="Files">
	<TreeView.Item id="first">first</TreeView.Item>
	<TreeView.Item id="folder" {onExpandedChange}>
		{#snippet leadingAction()}
			<TreeView.LeadingAction>
				{#snippet children({ isExpanded })}
					<button onclick={onpress}>{isExpanded ? '-' : '+'}</button>
				{/snippet}
			</TreeView.LeadingAction>
		{/snippet}
		{#snippet trailingVisual()}
			<TreeView.TrailingVisual>
				{#snippet children({ isExpanded })}{isExpanded ? 'shown' : 'hidden'}{/snippet}
			</TreeView.TrailingVisual>
		{/snippet}
		<input aria-label="Name" value="folder" />
		<label>Keep <input type="checkbox" /></label>
		<button onclick={onpress}>press</button>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- It goes nowhere. -->
		<a {href} data-testid="link">link</a>
		{#if hasLate}<button>late</button>{/if}
		{#snippet subTree()}
			<TreeView.SubTree><TreeView.Item id="inside">inside</TreeView.Item></TreeView.SubTree>
		{/snippet}
	</TreeView.Item>
	{#if hasLate}<TreeView.Item id="late" current>late</TreeView.Item>{/if}
</TreeView>
<button>after</button>
