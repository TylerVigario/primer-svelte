import DialogImpl from './Dialog.svelte';
import DialogBody from './DialogBody.svelte';
import DialogButtons from './DialogButtons.svelte';
import DialogCloseButton from './DialogCloseButton.svelte';
import DialogFooter from './DialogFooter.svelte';
import DialogHeader from './DialogHeader.svelte';
import DialogSubtitle from './DialogSubtitle.svelte';
import DialogTitle from './DialogTitle.svelte';

/** Primer's Dialog, with its parts as `Dialog.Header` and so on, as Primer exports it. */
export const Dialog: typeof DialogImpl & {
	Header: typeof DialogHeader;
	Title: typeof DialogTitle;
	Subtitle: typeof DialogSubtitle;
	Body: typeof DialogBody;
	Footer: typeof DialogFooter;
	Buttons: typeof DialogButtons;
	CloseButton: typeof DialogCloseButton;
} = Object.assign(DialogImpl, {
	Header: DialogHeader,
	Title: DialogTitle,
	Subtitle: DialogSubtitle,
	Body: DialogBody,
	Footer: DialogFooter,
	Buttons: DialogButtons,
	CloseButton: DialogCloseButton
});
