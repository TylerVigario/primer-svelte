<!-- A component that asks with useConfirm, from a button or a menu's item, and logs each answer. -->
<script lang="ts">
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import type { AskerProps } from '../../testing/AskerProps.js';
	import Note from './Note.test.svelte';
	import { useConfirm } from './useConfirm.js';

	let {
		options,
		fromMenu = false,
		counts = false,
		log = () => {},
		told = () => {}
	}: AskerProps = $props();

	const confirm = useConfirm();
	let count = $state(1);

	async function ask() {
		const isSure = await confirm({
			title: 'Delete the branch?',
			content: counts ? counted : 'It is gone for good.',
			...options
		});
		log(isSure ? 'yes' : 'no');
	}
	// svelte-ignore state_referenced_locally
	told(ask);
</script>

{#snippet counted()}
	{count} of them <Note />
	<button type="button" onclick={() => (count += 1)}>More</button>
{/snippet}

{#if fromMenu}
	<ActionMenu>
		<ActionMenu.Button>Actions</ActionMenu.Button>
		<ActionMenu.Overlay>
			<ActionList><ActionList.Item onSelect={ask}>Delete</ActionList.Item></ActionList>
		</ActionMenu.Overlay>
	</ActionMenu>
{:else}
	<button type="button" onclick={ask}>Ask</button>
{/if}
