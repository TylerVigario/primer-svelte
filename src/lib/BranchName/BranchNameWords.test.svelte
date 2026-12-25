<!-- A BranchName with the props given, holding the text given, after a branch's icon given `icon`. -->
<script lang="ts">
	import type { BranchNameCase } from '../../testing/BranchNameMarkup.js';
	import { GitBranchIcon } from '../octicons/index.js';
	import { Stack } from '../Stack/index.js';
	import BranchName from './BranchName.svelte';

	let { text, icon, ...props }: BranchNameCase = $props();
</script>

{#if text === undefined}
	<BranchName {...props} />
{:else if icon}
	<BranchName {...props}>
		<Stack direction="horizontal" gap="condensed" align="center"><GitBranchIcon />{text}</Stack>
	</BranchName>
{:else}
	<BranchName {...props}>{text}</BranchName>
{/if}
