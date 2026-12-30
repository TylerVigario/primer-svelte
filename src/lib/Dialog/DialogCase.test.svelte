<!-- A dialog of the cases in DialogMarkup.ts. -->
<script lang="ts">
	import { texts, type DialogCase } from '../../testing/DialogMarkup.js';
	import { Dialog } from './index.js';

	let { own, paragraphs = 1, buttons, header, body, footer }: DialogCase = $props();
</script>

{#snippet itsHeader()}
	<Dialog.Header {...header}>
		<Dialog.Title {...header}>{texts.title}</Dialog.Title>
		<Dialog.Subtitle {...header}>{texts.subtitle}</Dialog.Subtitle>
		<Dialog.CloseButton />
	</Dialog.Header>
{/snippet}
{#snippet itsBody()}<Dialog.Body {...body}>{texts.paragraph}</Dialog.Body>{/snippet}
{#snippet itsFooter()}
	<Dialog.Footer {...footer}><Dialog.Buttons buttons={[{ content: 'Done' }]} /></Dialog.Footer>
{/snippet}

<Dialog
	{...own}
	onClose={() => {}}
	footerButtons={buttons}
	header={header && itsHeader}
	body={body && itsBody}
	footer={footer && itsFooter}
>
	{#each { length: paragraphs }, index (index)}<p>{texts.paragraph}</p>{/each}
</Dialog>
