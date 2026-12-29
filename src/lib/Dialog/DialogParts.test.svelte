<!-- A dialog with a header, a body and a footer of the app's, or some of them. -->
<script lang="ts">
	import { Dialog } from './index.js';
	import type {
		DialogBodyProps,
		DialogCloseButtonProps,
		DialogProps,
		DialogSubtitleProps,
		DialogTitleProps
	} from './types.js';

	let {
		own,
		title,
		subtitle,
		close,
		body,
		footer = false,
		onClose = () => {}
	}: {
		own?: Partial<DialogProps>;
		title?: DialogTitleProps;
		subtitle?: DialogSubtitleProps;
		close?: DialogCloseButtonProps;
		body?: DialogBodyProps;
		footer?: boolean;
		onClose?: DialogProps['onClose'];
	} = $props();
</script>

{#snippet itsHeader()}
	<Dialog.Header>
		{#if title}<Dialog.Title {...title}>Its own title</Dialog.Title>{/if}
		{#if subtitle}<Dialog.Subtitle {...subtitle}>Its own subtitle</Dialog.Subtitle>{/if}
		{#if close}<Dialog.CloseButton {...close} />{/if}
	</Dialog.Header>
{/snippet}
{#snippet itsBody()}<Dialog.Body {...body}>Its own body</Dialog.Body>{/snippet}
{#snippet itsFooter()}<Dialog.Footer>Its own footer</Dialog.Footer>{/snippet}

<Dialog
	{...own}
	{onClose}
	header={title || subtitle || close ? itsHeader : undefined}
	body={body && itsBody}
	footer={footer ? itsFooter : undefined}
>
	Children
</Dialog>
