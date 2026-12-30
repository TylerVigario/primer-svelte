<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): CloseButton, and what DefaultHeader does for
	it, in packages/react/src/Dialog/Dialog.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- it closes its Dialog by itself, where Primer's has to be given `onClose`.
	- Escape closes the Dialog at the first press from it in a `header` of the app's too, where in Primer's the
	  first press closes only its tooltip (primer/react issue 9532).
	- it takes the attributes of a button (known to Primer: issue 8952), a name in another language among them.
-->
<!--
	@component
	The button that closes a Dialog, for a `header` of its own.
-->
<script lang="ts">
	import { on } from 'svelte/events';
	import IconButton from '../Button/IconButton.svelte';
	import { XIcon } from '../octicons/index.js';
	import { getDialogContext } from './DialogContext.js';
	import type { DialogCloseButtonProps } from './types.js';

	let {
		onClose,
		'aria-label': label = 'Close',
		ref = $bindable(),
		...rest
	}: DialogCloseButtonProps = $props();

	const dialog = getDialogContext();

	/** Closes the Dialog with Escape, ahead of the tooltip, which is open while the button has the focus. */
	const closeWithEscape = (button: HTMLElement) =>
		on(button, 'keydown', (event) => {
			if (event.key !== 'Escape' || !dialog) return;
			event.preventDefault();
			dialog.close('escape');
		});
</script>

<IconButton
	data-component="Dialog.CloseButton"
	{...rest}
	aria-label={label}
	variant="invisible"
	onclick={() => (onClose ? onClose() : dialog?.close('close-button'))}
	{@attach closeWithEscape}
	bind:ref
>
	{#snippet icon()}<XIcon />{/snippet}
</IconButton>
