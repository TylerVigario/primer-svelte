// @primer/react 38.50.0's own tests of IconButton (packages/react/src/Button/__tests__/Button.test.tsx),
// without that of a string as its icon, and tests of what the port does otherwise. How it is drawn is
// compared with Primer's in Button's tests.
import { flushSync, hydrate, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { asDrawn, asPorted, buttons, primerMarkup } from '../../testing/ButtonMarkup.js';
import serverMarkup from '../../testing/IconButton.server.txt?raw';
import ButtonCases from './ButtonCases.test.svelte';
import IconButtonPage from './IconButtonPage.test.svelte';

const button = () => document.querySelector<HTMLElement>('.IconButton')!;
const drawn = () => page.getByRole('button');
const popups = () => [...document.querySelectorAll<HTMLElement>('[popover]')];
const isOpen = () => popups().some((popup) => popup.matches(':popover-open'));

const given = (own: Record<string, unknown>) => ({ given: { 'aria-label': 'Search', ...own } });
const draw = (own: Record<string, unknown> = {}) =>
	render(ButtonCases, { alone: 'icon', ...given(own) });

/** Gives it the focus as the keyboard does, which opens its tooltip. */
async function focus() {
	await userEvent.keyboard('{F8}');
	button().focus();
}

describe('IconButton', () => {
	it.each([false, true])('renders an icon with disabled=%s', async (disabled) => {
		await draw({ disabled });
		await expect.element(drawn()).toHaveAccessibleName('Search');
		expect(button().querySelector('.octicon-search')).not.toBeNull();
	});

	it('replaces an icon with a spinner while loading', async () => {
		const { rerender } = await draw({ loading: true });
		await expect.element(drawn()).toHaveAccessibleName('Search');
		expect(button().querySelector('.octicon-search')).toBeNull();
		expect(button().querySelector('[data-component="Spinner"]')).not.toBeNull();
		await expect.element(drawn()).toHaveAttribute('aria-disabled', 'true');
		await rerender(given({ loading: false }));
		expect(button().querySelector('.octicon-search')).not.toBeNull();
		expect(button().querySelector('[data-component="Spinner"]')).toBeNull();
		await expect.element(drawn()).not.toHaveAttribute('aria-disabled');
	});

	it('should render label type tooltip on an icon button by default', async () => {
		await draw();
		expect(popups()[0].textContent).toBe('Search');
		expect(button().getAttribute('aria-labelledby')).toBe(popups()[0].id);
		expect(button().hasAttribute('aria-label')).toBe(false);
	});

	it('should render description type tooltip on an icon button', async () => {
		await draw({ description: 'Finds a food' });
		expect(button().getAttribute('aria-label')).toBe('Search');
		expect(popups()[0].textContent).toBe('Finds a food');
		expect(button().getAttribute('aria-describedby')).toBe(popups()[0].id);
	});

	it.each(['keyshortcuts', 'keybindingHint'])(
		'should append the shortcut to the tooltip text that names or describes it: %s',
		async (name) => {
			const { rerender } = await draw({ [name]: 'Command+H' });
			await expect.element(drawn()).toHaveAccessibleName('Search (command h)');
			await rerender(given({ [name]: 'Command+H', description: 'Finds a food' }));
			await expect.element(drawn()).toHaveAccessibleName('Search');
			await expect.element(drawn()).toHaveAccessibleDescription('Finds a food (command h)');
		}
	);

	it('should render aria-keyshortcuts when keyshortcuts prop is passed', async () => {
		const { rerender } = await draw({ keyshortcuts: 'Command+H' });
		for (const own of [{ description: 'Finds a food' }, { unsafeDisableTooltip: true }]) {
			expect(button().getAttribute('aria-keyshortcuts')).toBe('Command+H');
			expect(button().hasAttribute('keyshortcuts')).toBe(false);
			await rerender(given({ keyshortcuts: 'Command+H', ...own }));
		}
		expect(button().getAttribute('aria-keyshortcuts')).toBe('Command+H');
	});
});

describe("IconButton, beyond Primer's tests", () => {
	afterEach(() => {
		// Before the live region goes, as a button that loads would have another made for it.
		cleanup();
		for (const region of document.querySelectorAll('live-region')) region.remove();
	});

	it('shows its tooltip while it has the focus', async () => {
		await draw();
		expect(isOpen()).toBe(false);
		await focus();
		await expect.poll(isOpen).toBe(true);
	});

	it.each([
		['it has its own turned off', { unsafeDisableTooltip: true }],
		['it is disabled', { disabled: true }],
		['something else names it', { 'aria-label': undefined, 'aria-labelledby': 'note' }],
		['its name is empty', { 'aria-label': '' }]
	])('has no tooltip where %s', async (_, own) => {
		await draw(own);
		expect(popups()).toEqual([]);
	});

	it.each(['tooltip', 'trigger'] as const)(
		'has only the tooltip it is the trigger of: %s',
		async (shown) => {
			await render(IconButtonPage, { shown });
			expect(popups().map((popup) => popup.textContent)).toEqual(['Finds a food']);
			await expect.element(drawn()).toHaveAccessibleName('Search');
			await expect.element(drawn()).toHaveAccessibleDescription('Finds a food');
			await focus();
			await expect.poll(isOpen).toBe(true);
		}
	);

	it("has a tooltip beside another's trigger", async () => {
		await render(IconButtonPage, { shown: 'beside' });
		expect(popups().map((popup) => popup.textContent)).toEqual(['Search', 'Finds a food']);
	});

	it.each(['', null, undefined])(
		'is named, and shows its name, for a description of %j',
		async (description) => {
			await draw({ description });
			await expect.element(drawn()).toHaveAccessibleName('Search');
			expect(popups()[0].textContent).toBe('Search');
		}
	);

	it.each([true, 'true', 'menu', 'listbox', 'tree', 'grid', 'dialog'])(
		'closes its tooltip while a popup of its own is open: aria-haspopup %j',
		async (haspopup) => {
			const { rerender } = await draw({ 'aria-haspopup': haspopup, 'aria-expanded': false });
			await focus();
			await expect.poll(isOpen).toBe(true);
			for (const expanded of [true, 'true']) {
				await rerender(given({ 'aria-haspopup': haspopup, 'aria-expanded': expanded }));
				expect(isOpen()).toBe(false);
			}
			await expect.element(drawn()).toHaveAccessibleName('Search');
		}
	);

	it.each([
		{ 'aria-expanded': true },
		{ 'aria-haspopup': 'false', 'aria-expanded': true },
		{ 'aria-haspopup': false, 'aria-expanded': true },
		{ 'aria-haspopup': 'menu', 'aria-expanded': 'false' },
		{ 'aria-haspopup': 'menu' }
	] as const)('shows its tooltip where no popup is open: %j', async (own) => {
		await draw(own);
		await focus();
		await expect.poll(isOpen).toBe(true);
	});

	it("is described by the app's own description too, and by its loading", async () => {
		const { rerender } = await draw({ id: 'it', description: 'Finds', 'aria-describedby': 'note' });
		const [{ id }] = popups();
		expect(button().getAttribute('aria-describedby')).toBe(`note ${id}`);
		await rerender(
			given({ id: 'it', description: 'Finds', 'aria-describedby': 'note', loading: true })
		);
		expect(button().getAttribute('aria-describedby')).toMatch(/^it-loading-announcement note \S+$/);
	});

	it('is the same element, with its focus and name, as it starts and stops loading', async () => {
		const { rerender } = await draw({ loading: false });
		const element = button();
		element.focus();
		for (const loading of [true, false, true]) {
			await rerender(given({ loading }));
			expect([button(), document.activeElement]).toEqual([element, element]);
			await expect.element(drawn()).toHaveAccessibleName('Search');
			expect(document.getElementById(element.getAttribute('aria-labelledby')!)).toBe(popups()[0]);
		}
	});

	it('refers to no text of its own while it loads, as it has none', async () => {
		await draw({ loading: true, unsafeDisableTooltip: true });
		expect(button().hasAttribute('aria-labelledby')).toBe(false);
		await draw({ loading: true, 'aria-label': undefined });
		expect(document.querySelectorAll('.IconButton[aria-labelledby]')).toHaveLength(0);
	});

	it('binds its ref to the element, with a tooltip or without', async () => {
		const told = vi.fn<(ref: HTMLElement | null | undefined) => void>();
		const { rerender, unmount } = await render(IconButtonPage, { told });
		expect(told).toHaveBeenLastCalledWith(button());
		for (const unsafeDisableTooltip of [true, false]) {
			const before = button();
			await rerender({ unsafeDisableTooltip });
			expect(button()).not.toBe(before);
			// Svelte clears a binding a moment after its element goes.
			await new Promise((resolve) => setTimeout(resolve));
			expect(told).toHaveBeenLastCalledWith(button());
		}
		await unmount();
	});

	it('follows its props', async () => {
		const { container, rerender } = await render(ButtonCases, buttons['icon button plain']);
		for (const shape of [
			'danger',
			'described by both',
			'loading described',
			'shortcuts',
			'link',
			'disabled primary',
			'attributes',
			'labelled by',
			'loading',
			'plain'
		].map((name) => `icon button ${name}`)) {
			await rerender({ own: undefined, ...buttons[shape] });
			expect(asDrawn(container.innerHTML), shape).toBe(asPorted(primerMarkup[shape]));
		}
	});

	describe.runIf(server.browser === 'chromium')('in forced colors', () => {
		const force = (value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] });

		afterEach(() => force('none'));

		it('shows its dot', async () => {
			await force('active');
			await draw({ notificationIndicator: 'icon' });
			const dot = getComputedStyle(button(), '::before').backgroundColor;
			const system = document.body.appendChild(document.createElement('div'));
			const colors = ['LinkText', 'Canvas'].map((name) => {
				system.style.color = name;
				return getComputedStyle(system).color;
			});
			system.remove();
			expect(dot).toBe(colors[0]);
			expect(dot).not.toBe(colors[1]);
		});
	});

	it('takes over what the server drew', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const before = [...target.querySelectorAll('*')];
		const app = hydrate(ButtonCases, { target, props: buttons['icon button loading described'] });
		flushSync();
		expect([...target.querySelectorAll('*')]).toEqual(before);
		await unmountApp(app);
		target.remove();
	});
});
