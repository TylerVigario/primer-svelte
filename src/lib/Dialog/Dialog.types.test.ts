import type { ComponentProps, Snippet } from 'svelte';
import { describe, expectTypeOf, it } from 'vitest';
import { Dialog } from './index.js';
import type {
	DialogBodyProps,
	DialogButtonProps,
	DialogButtonsProps,
	DialogCloseButtonProps,
	DialogCloseGesture,
	DialogFooterProps,
	DialogHeaderProps,
	DialogProps,
	DialogSubtitleProps,
	DialogTitleProps
} from './types.js';

type OnClose = { onClose: () => void };

describe('Dialog', () => {
	it("takes its own props, and a dialog's", () => {
		expectTypeOf<ComponentProps<typeof Dialog>>().toEqualTypeOf<DialogProps>();
		expectTypeOf<OnClose & { id: 'a'; 'data-a': 'b' }>().toExtend<DialogProps>();
		expectTypeOf<OnClose & { title: 'A'; subtitle: 'B' }>().toExtend<DialogProps>();
		expectTypeOf<OnClose & { title: Snippet; subtitle: Snippet }>().toExtend<DialogProps>();
		expectTypeOf<OnClose & { width: 'small' }>().toExtend<DialogProps>();
		expectTypeOf<OnClose & { width: 400 | '40rem' }>().toExtend<DialogProps>();
		expectTypeOf<DialogProps['ref']>().toEqualTypeOf<HTMLDialogElement | null | undefined>();
	});

	it('is closed by the app', () => {
		expectTypeOf<object>().not.toExtend<Pick<DialogProps, 'onClose'>>();
		expectTypeOf<Parameters<DialogProps['onClose']>>().toEqualTypeOf<[DialogCloseGesture]>();
		expectTypeOf<DialogProps>().not.toHaveProperty('open');
		expectTypeOf<DialogProps>().not.toHaveProperty('closedby');
	});

	it('takes the places that Primer has a look for', () => {
		type At<T> = OnClose & { position: T };
		expectTypeOf<At<'center' | 'left' | 'right'>>().toExtend<DialogProps>();
		expectTypeOf<At<{ narrow: 'bottom' | 'fullscreen' }>>().toExtend<DialogProps>();
		expectTypeOf<At<{ narrow: 'center'; regular: 'left' }>>().toExtend<DialogProps>();
		expectTypeOf<At<'bottom'>>().not.toExtend<DialogProps>();
		expectTypeOf<At<{ narrow: 'left' }>>().not.toExtend<DialogProps>();
		expectTypeOf<At<{ regular: 'fullscreen' }>>().not.toExtend<DialogProps>();
	});
});

describe('its parts', () => {
	it('take their own props', () => {
		expectTypeOf<ComponentProps<typeof Dialog.Header>>().toEqualTypeOf<DialogHeaderProps>();
		expectTypeOf<ComponentProps<typeof Dialog.Title>>().toEqualTypeOf<DialogTitleProps>();
		expectTypeOf<ComponentProps<typeof Dialog.Subtitle>>().toEqualTypeOf<DialogSubtitleProps>();
		expectTypeOf<ComponentProps<typeof Dialog.Body>>().toEqualTypeOf<DialogBodyProps>();
		expectTypeOf<ComponentProps<typeof Dialog.Footer>>().toEqualTypeOf<DialogFooterProps>();
		expectTypeOf<ComponentProps<typeof Dialog.Buttons>>().toEqualTypeOf<DialogButtonsProps>();
		expectTypeOf<
			ComponentProps<typeof Dialog.CloseButton>
		>().toEqualTypeOf<DialogCloseButtonProps>();
	});

	it("have a button take a Button's props, with its text and its variant by other names", () => {
		expectTypeOf<{ content: 'Save'; buttonType: 'primary' }>().toExtend<DialogButtonProps>();
		expectTypeOf<{ content: Snippet; loading: true }>().toExtend<DialogButtonProps>();
		expectTypeOf<{ content: 'Save'; autofocus: true }>().toExtend<DialogButtonProps>();
		expectTypeOf<{ buttonType: 'primary' }>().not.toExtend<DialogButtonProps>();
		expectTypeOf<{ content: 'Save'; buttonType: 'link' }>().not.toExtend<DialogButtonProps>();
		expectTypeOf<DialogButtonProps>().not.toHaveProperty('variant');
		expectTypeOf<DialogButtonProps>().not.toHaveProperty('ref');
	});

	it('have a close button that needs nothing', () => {
		expectTypeOf<{ id: 'a' }>().toExtend<DialogCloseButtonProps>();
		expectTypeOf<{
			'aria-label': 'Cerrar';
			onClose: () => void;
		}>().toExtend<DialogCloseButtonProps>();
		expectTypeOf<DialogCloseButtonProps>().not.toHaveProperty('icon');
	});
});
