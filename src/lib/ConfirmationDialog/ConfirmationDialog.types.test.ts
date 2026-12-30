import type { ComponentProps, Snippet } from 'svelte';
import { describe, expectTypeOf, it } from 'vitest';
import type ConfirmationDialog from './ConfirmationDialog.svelte';
import type {
	ConfirmationDialogGesture,
	ConfirmationDialogProps,
	ConfirmOptions
} from './types.js';
import type { useConfirm } from './useConfirm.js';

type Needed = { title: 'Delete it?'; onClose: () => void };

describe('ConfirmationDialog', () => {
	it('takes its own props', () => {
		expectTypeOf<
			ComponentProps<typeof ConfirmationDialog>
		>().toEqualTypeOf<ConfirmationDialogProps>();
		expectTypeOf<Needed>().toExtend<ConfirmationDialogProps>();
		expectTypeOf<Needed & { width: 'small' | 400 | '40rem' }>().toExtend<ConfirmationDialogProps>();
		expectTypeOf<Needed & { cancelButtonContent: Snippet }>().toExtend<ConfirmationDialogProps>();
		expectTypeOf<Needed & { confirmButtonType: 'link' }>().not.toExtend<ConfirmationDialogProps>();
		expectTypeOf<ConfirmationDialogProps['ref']>().toEqualTypeOf<
			HTMLDialogElement | null | undefined
		>();
	});

	it('needs a title, and to be closed by the app', () => {
		expectTypeOf<Pick<Needed, 'title'>>().not.toExtend<ConfirmationDialogProps>();
		expectTypeOf<Pick<Needed, 'onClose'>>().not.toExtend<ConfirmationDialogProps>();
		expectTypeOf<Parameters<ConfirmationDialogProps['onClose']>>().toEqualTypeOf<
			[ConfirmationDialogGesture]
		>();
		expectTypeOf<ConfirmationDialogGesture>().toEqualTypeOf<
			'cancel' | 'close-button' | 'confirm' | 'escape'
		>();
	});

	it('has the look that Primer gives it', () => {
		for (const name of ['header', 'body', 'footer', 'footerButtons', 'position', 'role'] as const)
			expectTypeOf<ConfirmationDialogProps>().not.toHaveProperty(name);
	});
});

describe('useConfirm', () => {
	it('gives a function that resolves with the answer', () => {
		type Confirm = ReturnType<typeof useConfirm>;
		expectTypeOf<Parameters<Confirm>>().toEqualTypeOf<[ConfirmOptions]>();
		expectTypeOf<ReturnType<Confirm>>().toEqualTypeOf<Promise<boolean>>();
	});

	it('needs a title and a message', () => {
		type Asked = { title: 'Delete it?'; content: 'It is gone for good.' };
		expectTypeOf<Asked & { confirmButtonType: 'danger' }>().toExtend<ConfirmOptions>();
		expectTypeOf<{ title: Snippet; content: Snippet }>().toExtend<ConfirmOptions>();
		expectTypeOf<Pick<Asked, 'title'>>().not.toExtend<ConfirmOptions>();
		expectTypeOf<Pick<Asked, 'content'>>().not.toExtend<ConfirmOptions>();
		expectTypeOf<ConfirmOptions>().not.toHaveProperty('onClose');
		expectTypeOf<ConfirmOptions>().not.toHaveProperty('ref');
	});
});
