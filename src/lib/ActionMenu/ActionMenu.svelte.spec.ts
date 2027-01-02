// @primer/react 38.50.0's own tests (packages/react/src/ActionMenu/ActionMenu.test.tsx), but those of its
// CSS anchor positioning, which the port leaves out, and of a menu in a Dialog, which isn't ported, and
// tests of the markup, and of where the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { AnchorPosition } from '@primer/behaviors';
import { createRawSnippet, hydrate, tick, unmount as unmountApp } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	items,
	menus,
	nested,
	primerMarkup,
	type Entry,
	type MenuCase
} from '../../testing/ActionMenuMarkup.js';
import serverMarkup from '../../testing/ActionMenu.server.txt?raw';
import primerStyles from '../../testing/ActionMenuPrimer.css?raw';
import ActionMenuCase from './ActionMenuCase.test.svelte';
import ActionMenuRefs from './ActionMenuRefs.test.svelte';
import { ActionMenu } from './index.js';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = `* { box-sizing: border-box; } body { margin: 0; } ${primerStyles}`;
	added.push(style);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.restoreAllMocks();
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('dir');
});

const frames = async (count = 3) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};
const draw = (
	given: MenuCase & { own?: Record<string, unknown>; open?: boolean; beside?: HTMLElement }
) => render(ActionMenuCase, given);

const three = items('Cut', 'Copy', 'Paste');
const anchor = () =>
	document.querySelector<HTMLElement>('[aria-haspopup]:not([role^="menuitem"])')!;
const open = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')];
const item = (text: string) =>
	[...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find((element) =>
		element.textContent.startsWith(text)
	)!;
const button = (name: string) => page.getByRole('button', { name, exact: true });
/** The text of what has the focus. */
const focused = () => {
	const { activeElement } = document;
	return activeElement === document.body ? undefined : activeElement?.textContent;
};
/** What has the focus after each key. */
async function press(...keys: string[]) {
	const texts: (string | null | undefined)[] = [];
	for (const key of keys) {
		await userEvent.keyboard(key.length === 1 ? key : `{${key}}`);
		await frames();
		texts.push(focused());
	}
	return texts;
}
async function openMenu() {
	await userEvent.click(anchor());
	await expect.poll(() => open().length).toBe(1);
	await frames();
}
async function click(text: string) {
	// One that is disabled takes a click too, which does nothing.
	await userEvent.click(item(text), { force: true });
	await frames();
}
/** A key that a test's keyboard has no name for. */
async function type(key: string) {
	document.activeElement!.dispatchEvent(
		new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
	);
	await tick();
	return focused();
}

describe('ActionMenu, as Primer draws it', () => {
	it.each(Object.keys(menus))('%s', async (name) => {
		const { narrow, closed, click: clicked = [], ...given } = menus[name];
		if (narrow) await page.viewport(375, 720);
		await draw(given);
		if (!closed) await openMenu();
		for (const text of clicked) await click(text);
		await frames();

		const primer = primerMarkup[name];
		expect(asDrawn(anchor().outerHTML)).toBe(asPorted(primer.anchor));
		const overlays = document.querySelectorAll('[data-component="ActionMenu.Overlay"]');
		expect(overlays.length).toBe(primer.overlays.length);
		for (const [index, overlay] of [...overlays].entries())
			expect(asDrawn(overlay.outerHTML)).toBe(asPorted(primer.overlays[index]));

		// Its own part, beside one with Primer's class.
		const own = document.querySelector('.ActionMenuContainer');
		if (!own) return;
		const theirs = own.cloneNode(true) as Element;
		theirs.className = /prc-ActionMenu-ActionMenuContainer-[\w-]{5}/.exec(primer.overlays[0])![0];
		own.after(theirs);
		const [its, primers] = [own, theirs].map((element) => getComputedStyle(element));
		expect(primers.maxHeight).not.toBe('none');
		for (const property of its)
			expect(its.getPropertyValue(property), property).toBe(primers.getPropertyValue(property));
	});
});

describe('ActionMenu', () => {
	it('opens with a click on its button, and closes with another', async () => {
		await draw({ items: three });
		expect(anchor().getAttribute('aria-expanded')).toBe('false');
		await openMenu();
		expect(anchor().getAttribute('aria-expanded')).toBe('true');
		expect(focused()).toBe('Cut');
		await userEvent.click(anchor());
		await expect.poll(open).toEqual([]);
		expect(document.activeElement).toBe(anchor());
	});

	it.each([
		['Enter', 'Cut'],
		[' ', 'Cut'],
		['ArrowDown', 'Cut'],
		['ArrowUp', 'Paste']
	])('opens with %s, at %s', async (key, text) => {
		await draw({ items: three });
		anchor().focus();
		expect(await press(key)).toEqual([text]);
		expect(await press('Escape')).toEqual(['Edit']);
		expect(open()).toEqual([]);
	});

	it.each(['ArrowRight', 'ArrowLeft'])('stays closed with %s', async (key) => {
		await draw({ items: three });
		anchor().focus();
		expect(await press(key)).toEqual(['Edit']);
		expect(open()).toEqual([]);
	});

	it('goes from item to item, and from the last one to the first', async () => {
		await draw({ items: three });
		await openMenu();
		expect(
			await press('ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'PageUp')
		).toEqual(['Copy', 'Paste', 'Cut', 'Paste', 'Cut', 'Paste', 'Cut']);
		expect(await press('PageDown')).toEqual(['Paste']);
	});

	it.each(['Enter', ' ', 'click'])('closes as an item is chosen with %s', async (how) => {
		const onSelect = vi.fn();
		await draw({ items: [...items('Cut'), { text: 'Copy', own: { onSelect } }] });
		await openMenu();
		if (how === 'click') await click('Copy');
		else await press('ArrowDown', how);
		expect(onSelect).toHaveBeenCalledOnce();
		expect(open()).toEqual([]);
		expect(document.activeElement).toBe(anchor());
	});

	it.each<[string, Record<string, unknown>]>([
		['a link', { href: '#copied' }],
		['a link without an href', {}],
		['a link drawn as a button', { as: 'button', type: 'button' }]
	])('clicks %s once with Enter and with Space, and closes', async (_name, own) => {
		const onclick = vi.fn();
		await draw({
			items: [...items('Cut'), { text: 'Copy', link: true, own: { ...own, onclick } }]
		});
		const prevented: boolean[] = [];
		const listen = (event: Event) => void prevented.push(event.defaultPrevented);
		window.addEventListener('keypress', listen);
		for (const key of ['Enter', ' ']) {
			location.hash = '';
			await openMenu();
			await press('ArrowDown', key);
			expect(onclick, key).toHaveBeenCalledOnce();
			// The browser follows a link by itself with Enter, in a new tab with Control.
			const isFollowed = key === 'Enter' && 'href' in own;
			expect((onclick.mock.lastCall![0] as Event).isTrusted, key).toBe(isFollowed);
			// Firefox alone has a keypress of that one.
			if (!isFollowed) expect(prevented.pop(), key).toBe(true);
			expect(open(), key).toEqual([]);
			expect(document.activeElement, key).toBe(anchor());
			expect(location.hash, key).toBe(own.href ?? '');
			onclick.mockClear();
		}
		window.removeEventListener('keypress', listen);
	});

	it('chooses an item with a key without a click', async () => {
		const [onSelect, onclick] = [vi.fn(), vi.fn()];
		await draw({ items: [{ text: 'Cut', own: { onSelect, onclick } }] });
		for (const key of ['Enter', ' ']) {
			await openMenu();
			await press(key);
			expect((onSelect.mock.lastCall![0] as Event).type, key).toBe('keypress');
		}
		expect(onSelect).toHaveBeenCalledTimes(2);
		expect(onclick).not.toHaveBeenCalled();
	});

	it('stays open where an item prevents the default of its event', async () => {
		const onSelect = (event: Event) => event.preventDefault();
		await draw({ items: [{ text: 'Cut', own: { onSelect } }] });
		await openMenu();
		await click('Cut');
		await press('Enter');
		expect(open().length).toBe(1);
	});

	it.each([
		['Tab', 'After'],
		['Shift>}{Tab}{/Shift', 'Before']
	])('closes with %s, which goes on from its button', async (key, text) => {
		await draw({ items: three });
		await openMenu();
		expect(await press(key)).toEqual([text]);
		expect(open()).toEqual([]);
	});

	it('closes with a click outside, which leaves the focus where it goes', async () => {
		await draw({ items: three });
		await openMenu();
		await userEvent.click(button('Before'));
		await expect.poll(open).toEqual([]);
		expect(focused()).toBe('Before');
	});

	it.each(['Escape', 'Enter'])(
		'leaves the focus to the app with preventFocusOnClose: %s',
		async (key) => {
			await draw({ items: three, overlay: { preventFocusOnClose: true } });
			await openMenu();
			const focus = vi.spyOn(anchor(), 'focus');
			await press(key);
			expect(open()).toEqual([]);
			expect(focus).not.toHaveBeenCalled();
		}
	);

	it('hands the focus to a returnFocusRef', async () => {
		const target = document.body.appendChild(document.createElement('button'));
		added.push(target);
		await draw({ items: three, overlay: { returnFocusRef: target } });
		await openMenu();
		await press('Escape');
		expect(document.activeElement).toBe(target);
	});

	it('runs the handlers of its button first, which can keep it closed', async () => {
		const told: string[] = [];
		const onclick = (event: MouseEvent) => {
			told.push(`click, ${open().length} open`);
			if (told.length > 2) event.preventDefault();
		};
		const onkeydown = (event: KeyboardEvent) => told.push(event.key);
		await draw({ items: three, button: { onclick, onkeydown } });
		await openMenu();
		await press('Escape', 'Shift');
		expect(told).toEqual(['click, 0 open', 'Shift']);
		told.push('again');
		await userEvent.click(anchor());
		await frames();
		expect(open()).toEqual([]);
	});

	it('leaves its button alone once it is closed', async () => {
		const onOpenChange = vi.fn();
		const observe = vi.spyOn(MutationObserver.prototype, 'observe');
		const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
		await draw({ items: three, own: { onOpenChange } });
		await openMenu();
		const ofItems = observe.mock.calls.findIndex(([, options]) => options?.characterData);
		const observer = observe.mock.contexts[ofItems];
		expect(observer).toBeDefined();
		expect(disconnect.mock.contexts).not.toContain(observer);
		await press('Escape', 'Tab');
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
		expect(disconnect.mock.contexts).toContain(observer);
	});

	it('opens from an item of a list, which has no arrow then', async () => {
		await draw({ items: three, opener: 'item' });
		const opener = document.querySelector<HTMLElement>('[aria-haspopup]')!;
		expect(opener.querySelector('svg')).toBeNull();
		await userEvent.click(opener);
		await expect.poll(() => open().length).toBe(1);
	});

	it('has no heading in its list', async () => {
		const drawing = draw({ items: three, open: true, heading: 'Edit' });
		await expect(drawing).rejects.toThrow('ActionList.Heading');
	});

	it("doesn't open from a button that is loading", async () => {
		await draw({ items: three, button: { loading: true } });
		await userEvent.click(anchor(), { force: true });
		anchor().focus();
		await press('Enter', 'ArrowDown');
		expect(open()).toEqual([]);
	});

	it('has its parts in it', async () => {
		await expect(render(ActionMenu.Button, {})).rejects.toThrow('goes in an ActionMenu.');
		await expect(render(ActionMenu.Overlay, {})).rejects.toThrow('goes in an ActionMenu.');
	});
});

describe("ActionMenu's name", () => {
	it.each<[string, Partial<MenuCase>, string]>([
		['its button', {}, 'Edit'],
		['its button with an id of its own', { button: { id: 'edit' } }, 'Edit'],
		['its button, and not the description of a tooltip', { opener: 'tooltip' }, 'Edit'],
		['an icon button', { opener: 'icon' }, 'More actions'],
		['an anchor with an id', { opener: 'icon', anchorId: 'more' }, 'More actions'],
		['the tooltip that names its anchor', { opener: 'icon in tooltip' }, 'More actions'],
		['what the overlay says', { overlay: { 'aria-labelledby': 'mine' } }, 'Mine'],
		['what the list says', { list: { 'aria-label': 'Its own' } }, 'Its own']
	])('is that of %s', async (_, given, name) => {
		const mine = document.body.appendChild(document.createElement('p'));
		added.push(mine);
		Object.assign(mine, { id: 'mine', textContent: 'Mine' });
		await draw({ items: three, ...given });
		await openMenu();
		await expect.element(page.getByRole('menu', { name, exact: true })).toBeInTheDocument();
	});

	it('is there before the focus is in it', async () => {
		const names: (string | null)[] = [];
		const onfocus = () => names.push(open()[0].getAttribute('aria-labelledby'));
		await draw({ items: [{ text: 'Cut', own: { onfocus } }] });
		await openMenu();
		expect(names).toEqual([anchor().id]);
	});
});

describe("ActionMenu's open", () => {
	it('is followed and told of', async () => {
		const onOpenChange = vi.fn();
		const { rerender } = await draw({ items: three, open: true, own: { onOpenChange } });
		await expect.poll(() => open().length).toBe(1);
		await frames();
		expect(focused()).toBe('Cut');
		await rerender({ open: false });
		await expect.poll(open).toEqual([]);
		expect(onOpenChange).not.toHaveBeenCalled();
		await openMenu();
		await press('Escape');
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
	});

	it('is as the app has it where a binding refuses', async () => {
		let wanted = true;
		const asked: boolean[] = [];
		await render(ActionMenuCase, {
			items: three,
			get open() {
				return wanted;
			},
			set open(next) {
				asked.push(next);
			}
		});
		await expect.poll(() => open().length).toBe(1);
		await frames();
		await press('Escape', 'Tab');
		await click('Copy');
		expect(asked).toEqual([false, false, false]);
		expect(open().length).toBe(1);
		wanted = false;
	});

	it('starts at the first item each time the app opens it', async () => {
		const { rerender } = await draw({ items: three });
		anchor().focus();
		expect(await press('ArrowUp', 'Escape')).toEqual(['Paste', 'Edit']);
		await rerender({ open: true });
		await frames();
		expect(focused()).toBe('Cut');
	});

	it('is beside an element of the app without a button of its own', async () => {
		const target = document.body.appendChild(document.createElement('button'));
		added.push(target);
		target.style.cssText = 'position: absolute; left: 300px; top: 200px; width: 80px; height: 20px';
		target.textContent = 'Mine';
		await draw({ items: three, opener: 'none', open: true, beside: target });
		await expect.poll(() => open().length).toBe(1);
		// Once it has moved in.
		await expect
			.poll(() => {
				const { left, top } = document.querySelector('.Overlay')!.getBoundingClientRect();
				return [Math.round(left), Math.round(top)];
			})
			.toEqual([300, 224]);
		expect(await press('Escape')).toEqual(['Mine']);
	});
});

describe("ActionMenu's letters", () => {
	const foods = items('Apple', 'Banana', 'Avocado', 'Éclair', 'Файл', '1st', ' 🍋 Lemon');
	const shown = () =>
		[...document.querySelectorAll('[role="menuitem"]')].map((element) =>
			element.getAttribute('aria-keyshortcuts')
		);

	it('go to the first item that starts with one, and from there to the next, and around', async () => {
		await draw({ items: foods });
		await openMenu();
		expect(shown()).toEqual(['a', 'b', 'a', 'é', 'ф', '1', '🍋']);
		expect(await press('a', 'a', 'b', 'A', '1', 'x')).toEqual([
			'Avocado',
			'Apple',
			'Banana',
			'Apple',
			'1st',
			'1st'
		]);
	});

	it('are of any alphabet, with an accent or without', async () => {
		await draw({ items: foods });
		await openMenu();
		expect([await type('é'), await type('ф'), await type('e'), await type('Ф')]).toEqual([
			'Éclair',
			'Файл',
			'Éclair',
			'Файл'
		]);
	});

	it('are those of an item with a shortcut of its own', async () => {
		const own = (keys: string) => ({ own: { 'aria-keyshortcuts': keys } });
		await draw({
			items: [
				...items('Zero'),
				{ text: 'Copy', ...own('Meta+C') },
				{ text: 'Paste', ...own('v Control+V') }
			]
		});
		await openMenu();
		expect(await press('c', 'v', 'p')).toEqual(['Copy', 'Paste', 'Paste']);
		await press('Home');
		expect(await press('p')).toEqual(['Zero']);
		expect(item('Copy').getAttribute('aria-keyshortcuts')).toBe('Meta+C');
	});

	it('are those of items that come or change while it is open', async () => {
		const { rerender } = await draw({ items: items('Apple', 'Banana') });
		await openMenu();
		await rerender({ items: items('Apple', 'Zucchini') });
		await frames();
		expect(shown()).toEqual(['a', 'z']);
		expect(await press('z', 'a', 'b')).toEqual(['Zucchini', 'Apple', 'Apple']);
		await rerender({ items: items('Apple', 'Zucchini', 'Melon') });
		await frames();
		expect(shown()).toEqual(['a', 'z', 'm']);
		expect(await press('m')).toEqual(['Melon']);
		await rerender({ items: items('Apple', '', 'Melon') });
		await frames();
		expect(shown()).toEqual(['a', null, 'm']);
	});

	it('are left alone with a key that makes a shortcut of them, and in a field', async () => {
		await draw({ items: foods });
		await openMenu();
		for (const init of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }]) {
			document.activeElement!.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'b', bubbles: true, ...init })
			);
			expect(focused()).toBe('Apple');
		}
		const field = item('Apple').appendChild(document.createElement('input'));
		field.focus();
		await userEvent.keyboard('b');
		expect(document.activeElement).toBe(field);
		expect(field.value).toBe('b');
	});

	it("don't reach the page", async () => {
		const onkeydown = vi.fn();
		document.body.addEventListener('keydown', onkeydown);
		await draw({ items: foods });
		await openMenu();
		await press('b');
		expect(onkeydown).not.toHaveBeenCalled();
		await press('F8');
		expect(onkeydown).toHaveBeenCalledOnce();
		document.body.removeEventListener('keydown', onkeydown);
	});
});

describe('An ActionMenu without items', () => {
	it('keeps the focus on its button, and closes', async () => {
		await draw({ items: [] });
		await openMenu();
		expect(await press('ArrowUp', 'ArrowDown', 'a', 'Escape')).toEqual(Array(4).fill('Edit'));
		expect(open()).toEqual([]);
		await openMenu();
		expect(await press('Tab')).toEqual(['After']);
		expect(open()).toEqual([]);
	});

	it('goes to one that comes', async () => {
		const { rerender } = await draw({ items: [] });
		await openMenu();
		await rerender({ items: three });
		await frames();
		expect(await press('ArrowDown')).toEqual(['Cut']);
		anchor().focus();
		expect(await press('ArrowUp')).toEqual(['Paste']);
	});
});

describe('A submenu', () => {
	const pastes = item.bind(null, 'Paste special');

	it('says that it has a menu, and whether that is open', async () => {
		await draw({ items: nested });
		await openMenu();
		expect(pastes().getAttribute('aria-haspopup')).toBe('true');
		expect(pastes().getAttribute('aria-expanded')).toBe('false');
		expect(pastes().querySelector('.octicon-chevron-right')).not.toBeNull();
		await click('Paste special');
		expect(pastes().getAttribute('aria-expanded')).toBe('true');
		await expect
			.element(page.getByRole('menu', { name: 'Paste special', exact: true }))
			.toBeInTheDocument();
	});

	it('opens and closes with the arrows, each in turn', async () => {
		await draw({ items: nested });
		await openMenu();
		expect(await press('End', 'ArrowUp', 'ArrowRight', 'End', 'ArrowRight')).toEqual([
			'Undo',
			'Paste special',
			'Plain',
			'Paste from',
			'Clipboard'
		]);
		expect(open().length).toBe(3);
		expect(await press('ArrowRight', 'ArrowLeft', 'Escape')).toEqual([
			'Clipboard',
			'Paste from',
			'Paste special'
		]);
		expect(open().length).toBe(1);
		expect(await press('ArrowLeft')).toEqual(['Paste special']);
		expect(open().length).toBe(1);
	});

	it('hands the focus to a returnFocusRef once all are closed, and to its item on its own', async () => {
		const target = document.body.appendChild(document.createElement('button'));
		added.push(target);
		const overlay = { returnFocusRef: target };
		const deep = { text: 'Deep', sub: three, overlay };
		await draw({
			items: [...three, { text: 'More', sub: [...three, deep] }, { ...deep, text: 'Own' }]
		});
		await openMenu();
		await click('Own');
		await userEvent.keyboard('{Escape}');
		await frames();
		expect(document.activeElement).toBe(item('Own'));
		await click('More');
		await click('Deep');
		expect(open().length).toBe(3);
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => open().length).toBe(0);
		expect(document.activeElement).toBe(target);
		// It is for the submenu that was open, and not for another one or the menu itself.
		await openMenu();
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => open().length).toBe(0);
		expect(document.activeElement).toBe(anchor());
	});

	it.each(['Enter', ' '])('opens with %s', async (key) => {
		await draw({ items: nested });
		await openMenu();
		await press('p');
		expect(await press(key)).toEqual(['Plain']);
	});

	it('leaves the up and down arrows to the menu it is in', async () => {
		await draw({ items: [{ text: 'Only', sub: three }] });
		await openMenu();
		expect(await press('ArrowDown', 'ArrowUp')).toEqual(['Only', 'Only']);
		expect(open().length).toBe(1);
	});

	it('closes with another click on its item, and the menus around stay', async () => {
		await draw({ items: nested });
		await openMenu();
		await click('Paste special');
		expect(open().length).toBe(2);
		await click('Paste special');
		expect(open().length).toBe(1);
		expect(document.activeElement).toBe(pastes());
	});

	it('closes with the menus around it as an item in it is chosen', async () => {
		const onSelect = vi.fn();
		await draw({
			items: [{ text: 'More', sub: [{ text: 'Less', sub: [{ text: 'It', own: { onSelect } }] }] }]
		});
		await openMenu();
		await press('Enter', 'Enter', 'Enter');
		expect(onSelect).toHaveBeenCalledOnce();
		expect(open()).toEqual([]);
		expect(document.activeElement).toBe(anchor());
	});

	it('closes with the menus around it as Tab leaves it', async () => {
		await draw({ items: nested });
		await openMenu();
		await click('Paste special');
		expect(await press('Tab')).toEqual(['After']);
		expect(open()).toEqual([]);
	});

	it('closes with the menus around it with a click outside', async () => {
		await draw({ items: nested });
		await openMenu();
		await click('Paste special');
		await userEvent.click(button('Before'));
		await expect.poll(open).toEqual([]);
	});

	it('gives way to another', async () => {
		await draw({
			items: [
				{ text: 'First', sub: items('One') },
				{ text: 'Second', sub: items('Two') }
			]
		});
		await openMenu();
		await click('First');
		await click('Second');
		expect(open().map((menu) => menu.textContent.replace(/\s/g, ''))).toEqual([
			'FirstSecond',
			'Two'
		]);
		expect(focused()).toBe('Two');
	});

	it.each<[string, Record<string, unknown>]>([
		['disabled', { disabled: true }],
		['inactive', { inactiveText: 'Not now' }],
		['loading', { loading: true }]
	])("doesn't open from an item that is %s", async (_, own) => {
		await draw({ items: [{ text: 'More', own, sub: three }] });
		await openMenu();
		await click('More');
		for (const key of ['ArrowRight', 'Enter', ' ']) {
			expect(await press(key)).toEqual([item('More').textContent]);
			expect(open().length, key).toBe(1);
		}
	});

	it('has no trailing action on its item, as no item of a menu has', async () => {
		const trailingAction = createRawSnippet(() => ({ render: () => '<b></b>' }));
		const drawing = draw({
			items: [{ text: 'More', own: { trailingAction }, sub: three }],
			open: true
		});
		await expect(drawing).rejects.toThrow('ActionList.TrailingAction can not be used');
	});

	/** How far a submenu's side is from its item's, by the edges that are next to each other. */
	const isRightOf = (submenu: HTMLElement, of: HTMLElement) =>
		submenu.getBoundingClientRect().left > of.getBoundingClientRect().right - 20;

	it('is on the side its text goes to, where the arrow there opens it', async () => {
		await draw({ items: nested });
		await openMenu();
		await click('Paste special');
		await frames(20);
		expect(isRightOf(open()[1], open()[0])).toBe(true);
	});

	it('does so in right-to-left text, with the arrow in its item', async () => {
		document.documentElement.dir = 'rtl';
		await draw({ items: nested });
		await openMenu();
		await press('p');
		expect(pastes().querySelector('.octicon-chevron-left')).not.toBeNull();
		expect(await press('ArrowRight', 'ArrowLeft', 'End', 'ArrowLeft')).toEqual([
			'Paste special',
			'Plain',
			'Paste from',
			'Clipboard'
		]);
		await frames(20);
		expect(isRightOf(open()[0], open()[1])).toBe(true);
		expect(isRightOf(open()[1], open()[2])).toBe(true);
		expect(await press('ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowRight')).toEqual([
			'Clipboard',
			'Paste from',
			'Paste special',
			'Paste special'
		]);
		expect(open().length).toBe(1);
	});

	it("stays open where an item prevents the arrow's default, which is the menu's otherwise", async () => {
		const prevented: boolean[] = [];
		const told = (event: KeyboardEvent) => prevented.push(event.defaultPrevented);
		document.addEventListener('keydown', told);
		const onkeydown = (event: KeyboardEvent) => event.preventDefault();
		await draw({
			items: [{ text: 'More', sub: [{ text: 'Mine', own: { onkeydown } }, ...three] }]
		});
		await openMenu();
		await press('Enter');
		prevented.length = 0;
		expect(await press('ArrowLeft', 'End', 'ArrowLeft')).toEqual(['Mine', 'Mine', 'Mine']);
		item('Cut').focus();
		prevented.length = 0;
		expect(await press('ArrowLeft')).toEqual(['More']);
		expect(prevented).toEqual([true]);
		document.removeEventListener('keydown', told);
	});

	it('is on the side the app says', async () => {
		const sub: Entry = { text: 'More', sub: three, overlay: { side: 'outside-bottom' } };
		await draw({ items: [sub] });
		await openMenu();
		await click('More');
		await frames(20);
		const side = document.querySelectorAll('.Overlay')[1].getAttribute('data-side');
		expect(side).toBe('outside-bottom');
	});
});

describe("ActionMenu's place", () => {
	const place = () => document.querySelector('.Overlay')!.getBoundingClientRect();

	it("ends where its button does with an align of 'end'", async () => {
		const own = { style: 'margin-inline-start: 400px' };
		await draw({ items: three, button: own, overlay: { align: 'end' } });
		await openMenu();
		const { right } = anchor().getBoundingClientRect();
		await expect.poll(() => Math.round(place().right)).toBe(Math.round(right));
	});

	it('is told, and in view with displayInViewport', async () => {
		await page.viewport(300, 380);
		const told: string[] = [];
		const onPositionChange = ({ position }: { position: AnchorPosition }) =>
			told.push(position.anchorSide);
		const many = items(...'ABCDEFGHI');
		const { rerender } = await draw({ items: many, overlay: { onPositionChange } });
		await openMenu();
		expect(new Set(told)).toEqual(new Set(['outside-bottom']));
		await expect.poll(() => place().bottom).toBeGreaterThan(400);
		await rerender({ overlay: { displayInViewport: true } });
		await expect.poll(() => place().bottom).toBeLessThanOrEqual(380);
	});
});

describe('An ActionMenu on a narrow screen', () => {
	beforeEach(() => page.viewport(375, 720));

	it.each([undefined, false])('closes with Tab, with an open of %s', async (given) => {
		await draw({ items: three, open: given });
		await openMenu();
		expect(await press('Tab')).toEqual(['After']);
		expect(open()).toEqual([]);
	});

	it('that covers it starts at its first item, and Tab stays in it', async () => {
		await draw({ items: three, overlay: { variant: { narrow: 'fullscreen' } } });
		await openMenu();
		expect(focused()).toBe('Cut');
		await userEvent.tab();
		expect(document.activeElement?.getAttribute('data-component')).toBe(
			'AnchoredOverlay.CloseButton'
		);
		await userEvent.tab();
		expect(await press('ArrowDown', 'End', 'ArrowDown', 'p')).toEqual([
			'Copy',
			'Paste',
			'Cut',
			'Paste'
		]);
		await userEvent.click(page.getByRole('button', { name: 'Close' }));
		await expect.poll(open).toEqual([]);
		expect(document.activeElement).toBe(anchor());
	});
});

it('An ActionMenu that covers narrow screens is beside its button on a wide one', async () => {
	await draw({ items: three, overlay: { variant: { narrow: 'fullscreen' } } });
	await openMenu();
	expect(document.querySelector<HTMLElement>('.ActionMenuContainer')!.dataset.variant).toBe(
		'anchored'
	);
	expect(document.querySelector('[data-component="AnchoredOverlay.CloseButton"]')).toBeNull();
	expect(await press('ArrowUp')).toEqual(['Paste']);
	expect(await press('Tab')).toEqual(['After']);
});

describe("ActionMenu's refs", () => {
	it.each([
		['button', undefined],
		['a', 'a']
	] as const)('are its elements while they are drawn: %s', async (name, as) => {
		const told = vi.fn();
		const { rerender } = await render(ActionMenuRefs, { told, as });
		const drawn = document.querySelector('[data-component="ActionMenu.Button"]')!;
		expect(drawn.localName).toBe(name);
		expect(told.mock.lastCall).toEqual([{ anchor: drawn, button: drawn, overlay: undefined }]);
		await userEvent.click(drawn);
		await frames();
		const overlay = document.querySelector('[data-component="ActionMenu.Overlay"]');
		expect(overlay).not.toBeNull();
		expect(told.mock.lastCall).toEqual([{ anchor: drawn, button: drawn, overlay }]);
		await press('Escape');
		expect(told.mock.lastCall).toEqual([{ anchor: drawn, button: drawn, overlay: null }]);
		await rerender({ shown: false });
		expect(told.mock.lastCall).toEqual([{ anchor: null, button: null, overlay: null }]);
	});
});

describe("ActionMenu's server markup", () => {
	it('hydrates, and opens then where the app has it open', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const before = target.querySelector('[aria-haspopup]');
		const app = hydrate(ActionMenuCase, { target, props: { items: nested, open: true } });
		await expect.poll(() => open().length).toBe(1);
		await frames();
		expect(anchor()).toBe(before);
		expect(open()[0].getAttribute('aria-labelledby')).toBe(before!.id);
		expect(focused()).toBe('Cut');
		await unmountApp(app);
	});
});
