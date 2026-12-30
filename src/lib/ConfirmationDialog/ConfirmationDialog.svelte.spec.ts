// @primer/react 38.50.0's own tests of ConfirmationDialog and useConfirm
// (packages/react/src/ConfirmationDialog/ConfirmationDialog.test.tsx), its markup beside Primer's, and tests of
// where they depart from Primer and of what Svelte adds.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/dark.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createRawSnippet, hydrate, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import serverMarkup from '../../testing/ConfirmationDialog.server.txt?raw';
import {
	asDrawn,
	asPorted,
	confirmations,
	primerMarkup,
	texts
} from '../../testing/ConfirmationDialogMarkup.js';
import AskerPage from './AskerPage.test.svelte';
import ConfirmationDialogPage from './ConfirmationDialogPage.test.svelte';
import type { ConfirmationDialogProps } from './types.js';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = `* { box-sizing: border-box; } body { margin: 0; font: 14px sans-serif; }`;
	added.push(style);
	await page.viewport(1000, 720);
});

afterEach(() => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
});

const frames = async (count = 3) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};
const words = (text: string) => createRawSnippet(() => ({ render: () => `<b>${text}</b>` }));
const button = (name: string) => page.getByRole('button', { name, exact: true });
const drawn = () => [...document.querySelectorAll('dialog')];

/** Draws a page with a button that opens a dialog, and opens it. Returns what the page logs. */
async function open(
	own: Partial<ConfirmationDialogProps> = {},
	given: { isBare?: boolean; keeps?: boolean } = {}
) {
	const said: string[] = [];
	const { rerender } = await render(ConfirmationDialogPage, {
		own,
		log: (word: string) => said.push(word),
		...given
	});
	await userEvent.click(button('Open'));
	await expect.element(page.getByRole('alertdialog')).toBeVisible();
	return { said, rerender };
}

/** Draws a page that asks with useConfirm. Returns what it logs, and how to ask without its button. */
async function askerPage(given: Record<string, unknown> = {}) {
	const said: string[] = [];
	let ask = () => Promise.resolve();
	const { rerender } = await render(AskerPage, {
		log: (word: string) => said.push(word),
		told: (own: typeof ask) => (ask = own),
		...given
	});
	return { said, rerender, ask: () => ask() };
}

it.each(Object.keys(confirmations))('is drawn as Primer draws it: %s', async (name) => {
	const { own, isBare } = confirmations[name];
	await open(own, { isBare });
	expect(asDrawn(drawn()[0].outerHTML)).toBe(asPorted(primerMarkup[name]));
});

describe("ConfirmationDialog, in Primer's own tests", () => {
	it.each([
		[undefined, undefined, 'OK'],
		['primary', undefined, 'OK'],
		['danger', undefined, 'Cancel'],
		['danger', 'confirm', 'OK'],
		['normal', 'cancel', 'Cancel']
	] as const)(
		'focuses a button as it opens, for the type %s and the override %s',
		async (confirmButtonType, overrideButtonFocus, focused) => {
			await open({ confirmButtonType, overrideButtonFocus });
			await expect.element(button(focused)).toHaveFocus();
		}
	);

	it('has a button do nothing while it is loading', async () => {
		const { said } = await open({ confirmButtonLoading: true });
		await expect.element(button('OK')).toHaveAttribute('data-loading', 'true');
		await expect.element(button('Cancel')).toHaveAttribute('data-loading', 'false');
		await userEvent.click(button('OK'), { force: true });
		expect(said).toEqual([]);
		await userEvent.click(button('Cancel'));
		expect(said).toEqual(['cancel']);
	});
});

describe('ConfirmationDialog', () => {
	it.each([
		['OK', 'confirm'],
		['Cancel', 'cancel'],
		['Close', 'close-button']
	])('says which button was pressed: %s', async (name, gesture) => {
		const { said } = await open();
		await userEvent.click(button(name));
		expect(said).toEqual([gesture]);
		expect(drawn()).toHaveLength(0);
		await expect.element(button('Open')).toHaveFocus();
	});

	it('says that Escape closed it', async () => {
		const { said } = await open();
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual(['escape']);
	});

	it('is open while the app keeps it, as for a button that loads', async () => {
		const { said, rerender } = await open({ confirmButtonType: 'primary' }, { keeps: true });
		await userEvent.click(button('OK'));
		await rerender({ own: { confirmButtonType: 'primary', confirmButtonLoading: true } });
		await userEvent.click(button('OK'), { force: true });
		expect(said).toEqual(['confirm']);
		await expect.element(button('OK')).toHaveFocus();
		expect(drawn()[0].matches(':modal')).toBe(true);
	});

	it('is described by its message', async () => {
		await open();
		const [dialog] = drawn();
		expect(dialog).toHaveAccessibleName(texts.title);
		expect(dialog).toHaveAccessibleDescription(texts.message);
	});

	it('has no description without a message', async () => {
		await open({}, { isBare: true });
		expect(drawn()[0]).not.toHaveAttribute('aria-describedby');
	});

	it('has the default words on a button for blank ones', async () => {
		const { rerender } = await open({ cancelButtonContent: '', confirmButtonContent: '  ' });
		await expect.element(button('Cancel')).toBeVisible();
		await expect.element(button('OK')).toBeVisible();
		await rerender({ own: { cancelButtonContent: 'Keep', confirmButtonContent: 'Delete' } });
		await expect.element(button('Keep')).toBeVisible();
		await expect.element(button('Delete')).toBeVisible();
	});

	it.each([
		['some words', 'Delete this branch and close its pull requests', 'medium', 320],
		['a long word', 'Datenschutzeinstellungen'.repeat(3), 'medium', 1000],
		['words in a small one', 'Datenschutzeinstellungen zurücksetzen', 'small', 1000]
	])('has its buttons in it, however long their text is: %s', async (_, text, width, wide) => {
		await page.viewport(wide, 720);
		await open({ cancelButtonContent: text, confirmButtonContent: text, width });
		const [dialog] = drawn();
		await Promise.all(dialog.getAnimations().map(({ finished }) => finished));
		const { left, right } = dialog.getBoundingClientRect();
		const buttons = [...dialog.querySelectorAll('[data-component="Dialog.FooterButton"]')];
		expect(buttons).toHaveLength(2);
		for (const element of buttons) {
			const box = element.getBoundingClientRect();
			expect(box.left).toBeGreaterThanOrEqual(left + 15);
			expect(box.right).toBeLessThanOrEqual(right - 15);
			const words = element.querySelector('[data-component="text"]')!.getBoundingClientRect();
			expect(words.left).toBeGreaterThanOrEqual(box.left);
			expect(words.right).toBeLessThanOrEqual(box.right);
			expect(words.height).toBeGreaterThan(32);
			expect(words.bottom).toBeLessThanOrEqual(box.bottom);
		}
	});

	it('has its buttons as high as any other where their text is short', async () => {
		await open();
		await Promise.all(
			drawn()[0]
				.getAnimations()
				.map(({ finished }) => finished)
		);
		for (const name of ['Cancel', 'OK'])
			expect(button(name).element().getBoundingClientRect().height).toBeCloseTo(32, 0);
	});

	it('takes snippets for its title and buttons', async () => {
		await open({
			title: words('Delete them?'),
			cancelButtonContent: words('Keep'),
			confirmButtonContent: words('Delete')
		});
		expect(drawn()[0]).toHaveAccessibleName('Delete them?');
		await expect.element(button('Keep')).toBeVisible();
		await expect.element(button('Delete')).toHaveFocus();
	});

	it('opens what the server has drawn as the page hydrates', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const [dialog] = drawn();
		const mounted = hydrate(ConfirmationDialogPage, { target, props: { opened: true } });
		await frames();
		expect(drawn()).toEqual([dialog]);
		expect(dialog.matches(':modal')).toBe(true);
		expect(dialog).toHaveAccessibleDescription(texts.message);
		await unmount(mounted);
	});
});

describe('useConfirm', () => {
	it.each([
		['OK', 'yes'],
		['Cancel', 'no'],
		['Close', 'no']
	])('resolves with whether the user confirms: %s', async (name, answer) => {
		const { said } = await askerPage();
		await userEvent.click(button('Ask'));
		await expect.element(page.getByRole('alertdialog')).toBeVisible();
		expect(drawn()[0]).toHaveAccessibleDescription('It is gone for good.');
		expect(said).toEqual([]);
		await userEvent.click(button(name));
		await expect.poll(() => said).toEqual([answer]);
		expect(drawn()).toHaveLength(0);
		await expect.element(button('Ask')).toHaveFocus();
	});

	it('is a no for Escape', async () => {
		const { said } = await askerPage();
		await userEvent.click(button('Ask'));
		await expect.element(button('OK')).toHaveFocus();
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => said).toEqual(['no']);
	});

	it('hands its options to the dialog', async () => {
		await askerPage({
			options: {
				title: 'Delete the tag?',
				confirmButtonContent: 'Delete',
				confirmButtonType: 'danger',
				width: 'small'
			}
		});
		await userEvent.click(button('Ask'));
		await expect.element(button('Cancel')).toHaveFocus();
		await expect.element(button('Delete')).toHaveAttribute('data-variant', 'danger');
		expect(drawn()[0]).toHaveAccessibleName('Delete the tag?');
		expect(drawn()[0].dataset.width).toBe('small');
	});

	it('asks from a menu, and gives the focus back to its button', async () => {
		const { said } = await askerPage({ fromMenu: true });
		await userEvent.click(button('Actions'));
		await userEvent.click(page.getByRole('menuitem', { name: 'Delete' }));
		await expect.element(button('OK')).toHaveFocus();
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => said).toEqual(['yes']);
		await expect.element(button('Actions')).toHaveFocus();
	});

	it('leaves nothing on the page once it is answered', async () => {
		await askerPage();
		await userEvent.click(button('Ask'));
		await userEvent.click(button('OK'));
		const root = document.getElementById('__primerPortalRoot__')!;
		expect(root.childNodes).toHaveLength(0);
	});

	it('asks again, and two things at once, with the last on top', async () => {
		const { said, ask } = await askerPage();
		await userEvent.click(button('Ask'));
		await userEvent.click(button('Cancel'));
		void ask();
		void ask();
		await expect
			.poll(() => drawn().map((dialog) => dialog.matches(':modal')))
			.toEqual([true, true]);
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => said).toEqual(['no', 'yes']);
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => said).toEqual(['no', 'yes', 'no']);
		await expect.element(button('Ask')).toHaveFocus();
	});

	it('goes with the component that asks, and the answer is no', async () => {
		const { said, rerender } = await askerPage();
		await userEvent.click(button('Ask'));
		await expect.element(page.getByRole('alertdialog')).toBeVisible();
		await rerender({ isHere: false });
		expect(drawn()).toHaveLength(0);
		await expect.poll(() => said).toEqual(['no']);
	});

	it('goes with the dialog that the component is in', async () => {
		const { said, rerender } = await askerPage({ isInDialog: true });
		await userEvent.click(button('Ask'));
		await expect.element(page.getByRole('alertdialog')).toBeVisible();
		expect(drawn()[0].contains(drawn()[1])).toBe(true);
		await rerender({ isHere: false });
		expect(drawn()).toHaveLength(0);
		await expect.poll(() => said).toEqual(['no']);
	});

	it('asks nothing for a component that is gone, and the answer is no', async () => {
		const { said, rerender, ask } = await askerPage();
		await rerender({ isHere: false });
		await ask();
		expect(said).toEqual(['no']);
		expect(drawn()).toHaveLength(0);
	});

	it('has the contexts of the component that asks, and its state', async () => {
		await askerPage({ counts: true });
		await userEvent.click(button('Ask'));
		const message = () => document.querySelector('[data-component="Dialog.Body"]')!.textContent;
		await expect.poll(message).toMatch(/^1 of them\s+as noted/);
		await userEvent.click(button('More'));
		await expect.poll(message).toMatch(/^2 of them\s+as noted/);
	});

	it('is drawn where the overlays of the component are, in their colors and direction', async () => {
		await askerPage({ isDark: true });
		await userEvent.click(button('Ask'));
		await expect.element(page.getByRole('alertdialog')).toBeVisible();
		const [dialog] = drawn();
		const dark = document.getElementById('dark')!;
		expect(dark.contains(dialog)).toBe(true);
		const { backgroundColor, direction } = getComputedStyle(dialog);
		expect(direction).toBe('rtl');
		const probe = dark.appendChild(document.createElement('div'));
		probe.style.background = 'var(--overlay-bgColor)';
		expect(backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
		document.body.append(probe);
		expect(backgroundColor).not.toBe(getComputedStyle(probe).backgroundColor);
		probe.remove();
	});

	it('fails for a container that is not registered', async () => {
		const { ask } = await askerPage({ isLost: true });
		await expect(ask()).rejects.toThrow("Portal container 'lost' is not yet registered.");
		expect(drawn()).toHaveLength(0);
	});
});
