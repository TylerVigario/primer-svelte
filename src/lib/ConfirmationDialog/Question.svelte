<!-- What useConfirm draws: a ConfirmationDialog with its message as a prop. -->
<script lang="ts">
	import ConfirmationDialog from './ConfirmationDialog.svelte';
	import type { ConfirmationDialogProps, ConfirmOptions } from './types.js';

	let { content, ...rest }: ConfirmOptions & Pick<ConfirmationDialogProps, 'onClose'> = $props();
</script>

<ConfirmationDialog {...rest}>
	{#if typeof content === 'string'}{content}{:else}{@render content()}{/if}
</ConfirmationDialog>
