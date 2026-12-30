<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ConfirmationDialog/ConfirmationDialog.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- its message describes it, as Primer's own accessibility guidelines have it, so that a screen reader says
	  it as the dialog opens. Primer's is described by an element that isn't there
	  (primer/react issue 9549).
	- a button whose text is longer than the dialog has it in lines. Primer's sticks out of the dialog
	  (issue 9550).
	- a button whose text is blank has its default text (known to Primer: pull request 9154). In Primer's it has
	  no name.
	- its ref is a bindable prop, where React forwards a ref.
	- its title and the text of its buttons are strings or snippets.
	What its Dialog departs in is in Dialog.svelte.
-->
<!--
	@component
	A Dialog that asks the user to confirm or cancel what they are about to do. It always has these two buttons,
	and is open for as long as it is drawn.

	```svelte
	<Button variant="danger" onclick={() => (isOpen = true)}>Delete</Button>
	{#if isOpen}
		<ConfirmationDialog
			title="Delete the branch?"
			confirmButtonContent="Delete"
			confirmButtonType="danger"
			onClose={(gesture) => {
				isOpen = false;
				if (gesture === 'confirm') remove();
			}}
		>
			Its commits can't be restored.
		</ConfirmationDialog>
	{/if}
	```

	`useConfirm` asks the same in a line of the script.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Dialog } from '../Dialog/index.js';
	import type { ConfirmationDialogProps } from './types.js';

	let {
		onClose,
		title,
		cancelButtonContent,
		confirmButtonContent,
		confirmButtonType = 'normal',
		cancelButtonLoading = false,
		confirmButtonLoading = false,
		overrideButtonFocus,
		class: className,
		width = 'medium',
		height,
		children,
		ref = $bindable()
	}: ConfirmationDialogProps = $props();

	const messageId = $props.id();

	const wordsOr = (fallback: string, content?: string | Snippet) =>
		typeof content === 'string' && !content.trim() ? fallback : (content ?? fallback);

	const focused = $derived(
		overrideButtonFocus ?? (confirmButtonType === 'danger' ? 'cancel' : 'confirm')
	);
</script>

<Dialog
	data-component="ConfirmationDialog"
	role="alertdialog"
	aria-describedby={children && messageId}
	{onClose}
	{title}
	{width}
	{height}
	class={className}
	footerButtons={[
		{
			content: wordsOr('Cancel', cancelButtonContent),
			onclick: () => onClose('cancel'),
			autofocus: focused === 'cancel',
			loading: cancelButtonLoading,
			labelWrap: true
		},
		{
			content: wordsOr('OK', confirmButtonContent),
			buttonType: confirmButtonType,
			onclick: () => onClose('confirm'),
			autofocus: focused === 'confirm',
			loading: confirmButtonLoading,
			labelWrap: true
		}
	]}
	bind:ref
>
	{#snippet body()}
		<Dialog.Body id={children && messageId}>{@render children?.()}</Dialog.Body>
	{/snippet}
</Dialog>
