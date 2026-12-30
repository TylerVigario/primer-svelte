<!-- A dialog with its ref, and those of its parts, bound to variables, which `told` is handed. -->
<script lang="ts">
	import { Dialog } from './index.js';

	let {
		show = true,
		told
	}: { show?: boolean; told: (refs: Record<string, Element | null | undefined>) => void } =
		$props();

	let dialog = $state<HTMLDialogElement>();
	let header = $state<HTMLDivElement>();
	let title = $state<HTMLHeadingElement>();
	let subtitle = $state<HTMLHeadingElement>();
	let close = $state<HTMLButtonElement>();
	let body = $state<HTMLDivElement>();
	let footer = $state<HTMLDivElement>();

	$effect(() =>
		told({
			Dialog: dialog,
			'Dialog.Header': header,
			'Dialog.Title': title,
			'Dialog.Subtitle': subtitle,
			'Dialog.CloseButton': close,
			'Dialog.Body': body,
			'Dialog.Footer': footer
		})
	);
</script>

{#snippet itsHeader()}
	<Dialog.Header bind:ref={header}>
		<Dialog.Title bind:ref={title}>Title</Dialog.Title>
		<Dialog.Subtitle bind:ref={subtitle}>Subtitle</Dialog.Subtitle>
		<Dialog.CloseButton bind:ref={close} />
	</Dialog.Header>
{/snippet}
{#snippet itsBody()}<Dialog.Body bind:ref={body}>Body</Dialog.Body>{/snippet}
{#snippet itsFooter()}<Dialog.Footer bind:ref={footer}>Footer</Dialog.Footer>{/snippet}

{#if show}
	<Dialog
		onClose={() => {}}
		header={itsHeader}
		body={itsBody}
		footer={itsFooter}
		bind:ref={dialog}
	/>
{/if}
