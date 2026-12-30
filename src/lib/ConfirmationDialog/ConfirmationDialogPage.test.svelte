<!-- A page with a button that opens a confirmation dialog, which each gesture closes unless `keeps`. -->
<script lang="ts">
	import { texts } from '../../testing/ConfirmationDialogMarkup.js';
	import ConfirmationDialog from './ConfirmationDialog.svelte';
	import type { ConfirmationDialogGesture, ConfirmationDialogProps } from './types.js';

	let {
		own,
		isBare = false,
		opened = false,
		keeps = false,
		log = () => {}
	}: {
		own?: Partial<ConfirmationDialogProps>;
		/** Whether the dialog has no message. */
		isBare?: boolean;
		opened?: boolean;
		keeps?: boolean;
		log?: (said: string) => void;
	} = $props();

	// What it is as the test starts.
	// svelte-ignore state_referenced_locally
	let isOpen = $state(opened);
</script>

{#snippet message()}{texts.message}{/snippet}

<button type="button" onclick={() => (isOpen = true)}>Open</button>

{#if isOpen}
	<ConfirmationDialog
		title={texts.title}
		{...own}
		onClose={(gesture: ConfirmationDialogGesture) => {
			log(gesture);
			if (!keeps) isOpen = false;
		}}
		children={isBare ? undefined : message}
	/>
{/if}
