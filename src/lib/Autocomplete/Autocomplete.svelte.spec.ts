// @primer/react 38.50.0's tests of Autocomplete (packages/react/src/Autocomplete/Autocomplete.test.tsx), and what
// the port does beyond them. The comparison with what Primer draws is in AutocompletePrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { LiveRegionElement } from '@primer/live-region-element';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { hydrate, tick, unmount as unmountApp, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/Autocomplete.server.txt?raw';
import {
	items,
	served,
	type AutocompleteCase as AutocompleteProps
} from '../../testing/AutocompleteMarkup.js';
import AutocompleteCase from './AutocompleteCase.test.svelte';
import AutocompleteFieldCase from './AutocompleteFieldCase.test.svelte';
import { Autocomplete } from './index.js';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As BaseStyles sets it on the page.
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

type Case = AutocompleteProps & {
	isWithoutMenu?: boolean;
	text?: string | number;
	ids?: readonly string[];
	onsubmit?: (sent: string) => void;
};

/** Draws one, and returns what the app has of it, which its bindings write. */
async function draw(given: Partial<Case> = {}) {
	const app = $state({ text: given.text, ids: given.ids ?? [] });
	const props = {
		items,
		...given,
		get text() {
			return app.text;
		},
		set text(next) {
			app.text = next;
		},
		get ids() {
			return app.ids;
		},
		set ids(next) {
			app.ids = next;
		}
	};
	const { rerender } = await render(AutocompleteCase, props);
	return { app, rerender };
}

const field = (name = 'Word') => page.getByRole('combobox', { name }).element() as HTMLInputElement;
const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];
const option = (name: string) => options().find((one) => one.textContent.trim() === name)!;
/** The items on show. */
const listed = () =>
	options()
		.filter((one) => one.checkVisibility())
		.map((one) => one.textContent.trim());
/** The item the keys are at. */
const active = () => {
	const id = field().getAttribute('aria-activedescendant');
	return id ? document.getElementById(id)?.textContent.trim() : undefined;
};
/** What the field shows, with what is selected in brackets, or a | for the caret. */
const shown = () => {
	const { value, selectionStart: start, selectionEnd: end } = field();
	const [before, within, after] = [
		value.slice(0, start!),
		value.slice(start!, end!),
		value.slice(end!)
	];
	return `${before}${within ? `[${within}]` : '|'}${after}`;
};
const isOpen = () => field().ariaExpanded === 'true';

/** Presses keys, one after the other, each once what the last one did is drawn. */
async function press(...keys: string[]) {
	for (const key of keys) {
		await userEvent.keyboard(key);
		// The focus zone notices another list in a microtask after it is drawn.
		await tick();
		await new Promise(requestAnimationFrame);
	}
}
async function type(...keys: string[]) {
	field().focus();
	await press(...keys);
}

describe('Autocomplete.Input', () => {
	it('has the class it is given', async () => {
		await draw({ input: { class: 'mine' } });
		expect(field().closest('.mine')).not.toBeNull();
	});

	it('has the data-component of each part when the menu is shown', async () => {
		await draw();
		await expect.element(field()).toHaveAttribute('data-component', 'Autocomplete.Input');
		await type('z');
		expect(document.querySelector('[data-component="Autocomplete.Overlay"]')).not.toBeNull();
		expect(document.querySelector('[data-component="Autocomplete.Menu"]')).not.toBeNull();
	});

	it("calls the app's handlers", async () => {
		const names = ['oninput', 'onfocus', 'onkeydown', 'onkeyup', 'onkeypress', 'onblur'];
		const handlers = Object.fromEntries(names.map((name) => [name, vi.fn()]));
		await draw({ input: handlers });
		for (const name of names) expect(handlers[name], name).not.toHaveBeenCalled();
		await type('z', '{Enter}');
		field().blur();
		for (const name of names) expect(handlers[name], name).toHaveBeenCalled();
	});

	it.each(['{ArrowDown}', '{ArrowUp}'])('opens with %s, at the first item', async (key) => {
		await draw({ text: 't' });
		field().focus();
		field().setSelectionRange(1, 1);
		expect(isOpen()).toBe(false);
		await press(key);
		expect(isOpen()).toBe(true);
		expect(active()).toBe('two');
		expect(shown()).toBe('t|');
	});

	it('stays closed with an arrow key and Alt', async () => {
		await draw();
		await type('{Alt>}{ArrowDown}{/Alt}');
		expect(isOpen()).toBe(false);
	});

	it('closes as the focus leaves it', async () => {
		await draw();
		await type('{ArrowDown}');
		expect(isOpen()).toBe(true);
		field().blur();
		await tick();
		expect(isOpen()).toBe(false);
		expect(field().getAttribute('aria-activedescendant')).toBeNull();
	});

	it('completes what is typed, with the rest selected', async () => {
		const { app } = await draw();
		await type('z');
		expect(shown()).toBe('z[ero]');
		await press('e');
		expect(shown()).toBe('ze[ro]');
		expect(app.text).toBe('ze');
	});

	it('does not complete it after Backspace, until another key', async () => {
		const { app } = await draw();
		await type('z', 'e', '{Backspace}');
		expect(shown()).toBe('ze|');
		await press('r');
		expect(shown()).toBe('zer[o]');
		await press('{Backspace}', '{Backspace}');
		expect(shown()).toBe('ze|');
		expect(app.text).toBe('ze');
	});

	it('does not complete it after Delete', async () => {
		await draw();
		await type('z', '{Delete}');
		expect(shown()).toBe('z|');
	});

	it('can be shortened after the arrow keys went to an item', async () => {
		const { app } = await draw();
		await type('t', '{ArrowDown}', 'h');
		expect(shown()).toBe('th[ree]');
		await press('{Backspace}');
		expect(shown()).toBe('th|');
		await press('{Backspace}');
		expect(app.text).toBe('t');
		expect(shown()).toBe('t|');
	});

	it('has the caret after what completed it once it is chosen', async () => {
		await draw();
		await type('z');
		expect(shown()).toBe('z[ero]');
		await press('{Enter}');
		expect(shown()).toBe('zero|');
	});

	it('completes nothing with an item that starts otherwise', async () => {
		const filterFn = (item: { text: string }) => item.text.includes('w');
		await draw({ menu: { filterFn } });
		await type('w');
		expect(active()).toBe('two');
		expect(shown()).toBe('w|');
		await press('{ArrowDown}');
		expect(active()).toBe('twenty');
		expect(shown()).toBe('w|');
	});

	it('completes nothing with an item that is chosen already', async () => {
		await draw({ ids: ['2'], menu: { selectionVariant: 'multiple' } });
		await type('t');
		expect(active()).toBe('two');
		expect(shown()).toBe('t|');
		await press('{ArrowDown}');
		expect(shown()).toBe('t[hree]');
	});

	it('completes nothing once the app has another text for it', async () => {
		const { app } = await draw();
		await type('z');
		app.text = 't';
		await press();
		expect(shown()).toBe('t|');
		field().blur();
		app.text = 'f';
		await type('{ArrowDown}');
		expect(active()).toBe('four');
		expect(shown()).toBe('f|');
	});

	it('takes the arrow keys only while it is open', async () => {
		await draw();
		await type('z', '{Escape}', '{Alt>}{ArrowDown}{/Alt}', '{Home}');
		expect(isOpen()).toBe(false);
		expect(field().getAttribute('aria-activedescendant')).toBeNull();
	});

	it('leaves a number as it is typed', async () => {
		const numbers = ['1', '1.05'].map((text) => ({ id: text, text }));
		const { app } = await draw({ items: numbers, input: { type: 'number', step: 'any' } });
		await type('1', '.', '0');
		expect(field().valueAsNumber).toBe(1);
		await press('5');
		expect(field().value).toBe('1.05');
		expect(app.text).toBe(1.05);
		expect(listed()).toEqual(['1.05']);
	});

	it('is emptied with Escape, which the app has too', async () => {
		const { app } = await draw();
		await type('z', 'e', '{Escape}');
		expect(isOpen()).toBe(false);
		expect(shown()).toBe('|');
		expect(app.text).toBe('');
	});

	it('has what was typed once the focus leaves it, without the rest', async () => {
		const { app } = await draw();
		await type('z', 'e');
		await userEvent.click(page.getByRole('textbox', { name: 'Next' }));
		expect(field().value).toBe('ze');
		expect(app.text).toBe('ze');
	});

	it('has all of a word that was typed in full', async () => {
		const sent = vi.fn();
		const { app } = await draw({ onsubmit: sent });
		await type('z', 'e', 'r', 'o');
		expect(app.text).toBe('zero');
		await userEvent.click(page.getByRole('button', { name: 'Send' }));
		expect(field().value).toBe('zero');
		expect(sent).toHaveBeenCalledWith('zero');
	});

	it.each(['{End}', '{ArrowRight}'])('keeps what completes it once %s took it', async (key) => {
		const { app } = await draw();
		await type('z', key);
		expect(shown()).toBe('zero|');
		await userEvent.click(page.getByRole('textbox', { name: 'Next' }));
		expect(field().value).toBe('zero');
		expect(app.text).toBe('zero');
	});

	it('can have a value of 0', async () => {
		await draw({ text: 0 });
		await expect.element(field()).toHaveValue('0');
	});

	it('hands the focus on with Tab while it is open', async () => {
		await draw();
		await type('z', '{Tab}');
		await expect.element(page.getByRole('textbox', { name: 'Next' })).toHaveFocus();
		expect(isOpen()).toBe(false);
	});

	it('keeps the caret where a letter goes in the middle', async () => {
		await draw();
		await type('z', 'r', '{ArrowLeft}', 'e');
		expect(shown()).toBe('ze|r');
		await press('x');
		expect(shown()).toBe('zex|r');
	});

	it('completes a word that starts with a capital, and keeps what was typed', async () => {
		const { app } = await draw({ items: [{ id: 'a', text: 'Zero' }] });
		await type('z');
		expect(shown()).toBe('z[ero]');
		expect(app.text).toBe('z');
		await press('{Enter}');
		expect(shown()).toBe('Zero|');
		expect(app.text).toBe('Zero');
	});

	it('stays open with a click in it', async () => {
		await draw();
		await type('z');
		await userEvent.click(field());
		expect(isOpen()).toBe(true);
	});

	it('neither opens, nor is emptied, where it can only be read', async () => {
		const { app } = await draw({ text: 't', input: { readonly: true } });
		expect(field().readOnly).toBe(true);
		await type('{ArrowDown}', '{Enter}', '{Escape}');
		expect(isOpen()).toBe(false);
		expect(app).toEqual({ text: 't', ids: [] });
	});

	it('lists what is found in a field without a selection, and completes nothing', async () => {
		const { app } = await draw({ input: { type: 'email' } });
		await type('z');
		expect(listed()).toEqual(['zero']);
		expect(field().value).toBe('z');
		await press('{ArrowDown}');
		document.dispatchEvent(new Event('selectionchange'));
		expect(field().value).toBe('z');
		expect(app.text).toBe('z');
		await press('{Enter}');
		expect(app.text).toBe('zero');
	});

	it('has its text at first, and again once its form is reset', async () => {
		const { app } = await draw({ input: { defaultValue: 'one' } });
		expect(field().value).toBe('one');
		await type('{End}', 't');
		expect(app.text).toBe('onet');
		await userEvent.click(page.getByRole('button', { name: 'Reset' }));
		expect(field().value).toBe('one');
		expect(isOpen()).toBe(false);
	});
});

describe.runIf(server.browser === 'chromium')('Autocomplete.Input with an input method', () => {
	const session = () =>
		cdp() as unknown as { send: (method: string, params: object) => Promise<void> };
	async function compose(...texts: string[]) {
		for (const text of texts) {
			const at = text.length;
			await session().send('Input.imeSetComposition', {
				text,
				selectionStart: at,
				selectionEnd: at
			});
			await press();
			await new Promise(requestAnimationFrame);
		}
	}

	it('completes a word only once it is composed', async () => {
		const { app } = await draw();
		field().focus();
		await compose('z', 'ze', 'zer');
		expect(shown()).toBe('zer|');
		expect(listed()).toEqual(['zero']);
		await session().send('Input.insertText', { text: 'zer' });
		await expect.poll(shown).toBe('zer[o]');
		expect(app.text).toBe('zer');
	});
});

describe('Autocomplete.Input while a word is composed', () => {
	const composing = (key: string) =>
		new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true });

	it('leaves the arrow keys and Escape to the input method', async () => {
		await draw();
		await type('t');
		for (const key of ['ArrowDown', 'Escape']) {
			const event = composing(key);
			field().dispatchEvent(event);
			expect(event.defaultPrevented).toBe(false);
		}
		await press();
		expect(active()).toBe('two');
		expect(isOpen()).toBe(true);
		expect(shown()).toBe('t[wo]');
	});

	it('leaves the caret where a word was composed in the middle', async () => {
		await draw();
		await type('z', 'e', '{Backspace}', '{ArrowLeft}');
		expect(shown()).toBe('z|e');
		for (const name of ['compositionstart', 'compositionend'])
			field().dispatchEvent(new CompositionEvent(name, { bubbles: true }));
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(shown()).toBe('z|e');
	});

	it('completes nothing once it is called off', async () => {
		await draw();
		await type('{ArrowDown}');
		for (const name of ['compositionstart', 'compositionend'])
			field().dispatchEvent(new CompositionEvent(name, { bubbles: true }));
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(active()).toBe('zero');
		expect(shown()).toBe('|');
	});

	it('does not open with an arrow key', async () => {
		await draw();
		field().focus();
		field().dispatchEvent(composing('ArrowDown'));
		await press();
		expect(isOpen()).toBe(false);
	});
});

describe('Autocomplete.Menu', () => {
	it('has an active item only while it is open, without an overlay', async () => {
		await draw({ isAlone: true });
		const hidden = document.getElementById('word-menu')!;
		expect(hidden.checkVisibility()).toBe(false);
		await userEvent.click(field());
		expect(field().getAttribute('aria-activedescendant')).toBeNull();
		await press('{ArrowDown}');
		await expect.element(field()).toHaveFocus();
		expect(active()).toBe('zero');
		expect(hidden.checkVisibility()).toBe(true);
		field().blur();
		await tick();
		expect(field().getAttribute('aria-activedescendant')).toBeNull();
	});

	it('closes with Escape without an overlay, and keeps what is around it open', async () => {
		const { app } = await draw({ isAlone: true });
		const outside = vi.fn();
		document.addEventListener('keydown', outside);
		await type('z', '{Escape}');
		document.removeEventListener('keydown', outside);
		expect(isOpen()).toBe(false);
		expect(app.text).toBe('');
		expect((outside.mock.calls[1][0] as Event).defaultPrevented).toBe(true);
	});

	it('goes through the items with the arrow keys, and round', async () => {
		await draw();
		await type('t', '{ArrowDown}');
		expect(active()).toBe('three');
		expect(shown()).toBe('t[hree]');
		await press('{ArrowUp}', '{ArrowUp}');
		expect(active()).toBe('twentyone');
		expect(shown()).toBe('t[wentyone]');
	});

	it('tells a custom filter function which of the items it is, whatever the order', async () => {
		const filterFn = (item: unknown, index: number) => index === 5;
		await draw({ ids: ['7'], menu: { filterFn } });
		await type('{ArrowDown}');
		expect(listed()).toEqual(['five']);
	});

	it('uses a custom filter function', async () => {
		const filterFn = vi.fn((item: { text: string }) => item.text.includes('o'));
		await draw({ menu: { filterFn } });
		await type('z');
		expect(filterFn).toHaveBeenCalledWith(items[0], 0);
		expect(listed()).toEqual(['zero', 'one', 'two', 'four', 'twentyone']);
	});

	it('has the chosen items first once it opens again', async () => {
		await draw({ ids: ['5'], menu: { selectionVariant: 'multiple' } });
		await type('{ArrowDown}');
		expect(listed().slice(0, 3)).toEqual(['five', 'zero', 'one']);
		await userEvent.click(option('three'));
		expect(listed().slice(0, 3)).toEqual(['five', 'zero', 'one']);
		await press('{Escape}', '{ArrowDown}');
		expect(listed().slice(0, 3)).toEqual(['three', 'five', 'zero']);
	});

	it('has the order of a custom sort function', async () => {
		const sortOnCloseFn = (a: string, b: string) => Number(b) - Number(a);
		await draw({ menu: { sortOnCloseFn } });
		await type('{ArrowDown}');
		expect(listed().slice(0, 3)).toEqual(['twentyone', 'twenty', 'seven']);
	});

	it.each([true, false])(
		'has items that come later after the others, alone %s',
		async (isAlone) => {
			const [b, a, d, c] = ['b', 'a', 'd', 'c'].map((text) => ({ id: text, text }));
			const { rerender } = await draw({
				isAlone,
				items: [b, d],
				menu: { selectionVariant: 'multiple' }
			});
			await type('{ArrowDown}');
			await rerender({ items: [a, b, c, d] });
			expect(listed()).toEqual(['b', 'd', 'a', 'c']);
			await rerender({ items: [a, c, d] });
			expect(listed()).toEqual(['d', 'a', 'c']);
			await rerender({ items: [a, b, c, d] });
			expect(listed()).toEqual(['b', 'd', 'a', 'c']);
			await press('{Escape}', '{ArrowDown}');
			expect(listed()).toEqual(['a', 'b', 'c', 'd']);
		}
	);

	it('says when it opens and closes, and only then', async () => {
		const onOpenChange = vi.fn();
		await draw({ menu: { onOpenChange, selectionVariant: 'multiple' } });
		expect(onOpenChange).not.toHaveBeenCalled();
		await type('z', 'e', '{Enter}', '{ArrowDown}', '{Enter}');
		expect(onOpenChange.mock.calls).toEqual([[true]]);
		await press('{Escape}');
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
	});

	it('says nothing once it is gone', async () => {
		const onOpenChange = vi.fn();
		const { rerender } = await draw({ menu: { onOpenChange } });
		await rerender({ isWithoutMenu: true });
		await type('z');
		expect(isOpen()).toBe(true);
		expect(onOpenChange).not.toHaveBeenCalled();
	});

	it('stays open while an item has the focus, and gives it back', async () => {
		const { app } = await draw({
			menu: {
				addNewItem: { id: 'new', text: 'Add it', handleAddItem() {} },
				selectionVariant: 'multiple'
			}
		});
		await type('{ArrowDown}');
		// As a screen reader does it.
		for (const name of ['one', 'Add it']) {
			option(name).focus();
			await tick();
			expect(isOpen()).toBe(true);
			option(name).click();
			await tick();
			await expect.element(field()).toHaveFocus();
		}
		expect(app.ids).toEqual(['1']);
	});

	it('scrolls in an element it is given, and only with the keys', async () => {
		const many = Array.from({ length: 40 }, (_, n) => ({ id: `${n}`, text: `item ${n}` }));
		const { rerender } = await draw({ isAlone: true, items: many });
		const scroller = document.getElementById('word-menu')!;
		await rerender({ menu: { customScrollContainerRef: scroller } });
		await type('{ArrowDown}');
		Object.assign(scroller.style, { display: 'block', height: '100px', overflow: 'auto' });
		const bottom = (name: string) =>
			option(name).getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
		const cut = options()
			.find((one) => bottom(one.textContent.trim()) > 0)!
			.textContent.trim();
		const over = new MouseEvent('mousemove', { bubbles: true });
		option(cut).dispatchEvent(over);
		await press();
		expect(active()).toBe(cut);
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(scroller.scrollTop).toBe(0);
		await press('{ArrowDown}');
		await expect.poll(() => scroller.scrollTop).toBeGreaterThan(0);
		// A little further than the item.
		await expect.poll(() => Math.round(bottom(active()!))).toBe(-8);
	});

	it('puts a single choice in the input, closes, and says what was chosen', async () => {
		const onSelectedChange = vi.fn();
		const { app } = await draw({ menu: { onSelectedChange } });
		await type('{ArrowDown}', '{Enter}');
		expect(onSelectedChange.mock.calls).toEqual([[[items[0]]]]);
		expect(app).toEqual({ text: 'zero', ids: ['0'] });
		expect(shown()).toBe('zero|');
		expect(isOpen()).toBe(false);
	});

	it('has one chosen at a time with a single choice', async () => {
		const onSelectedChange = vi.fn();
		const { app } = await draw({ ids: ['1'], menu: { onSelectedChange } });
		await type('t', 'w', '{Enter}');
		expect(onSelectedChange.mock.calls).toEqual([[[items[2]]]]);
		expect(app).toEqual({ text: 'two', ids: ['2'] });
	});

	it('takes a single choice back, and empties the input', async () => {
		const onSelectedChange = vi.fn();
		const { app } = await draw({ ids: ['2'], text: 'two', menu: { onSelectedChange } });
		await type('{ArrowDown}');
		await expect.element(option('two')).toHaveAttribute('aria-selected', 'true');
		await press('{Enter}');
		expect(onSelectedChange.mock.calls).toEqual([[[]]]);
		expect(app).toEqual({ text: '', ids: [] });
	});

	it('has a text the app gives in place of the one it put in the input', async () => {
		const { app, rerender } = await draw({
			menu: { onSelectedChange: () => void rerender({ text: '' }) }
		});
		await type('{ArrowDown}', '{Enter}');
		expect(app.ids).toEqual(['0']);
		expect(field().value).toBe('');
	});

	it('stays open with several choices, and empties the input', async () => {
		const onSelectedChange = vi.fn();
		const { app } = await draw({ menu: { onSelectedChange, selectionVariant: 'multiple' } });
		await type('t');
		await userEvent.click(option('three'));
		expect(isOpen()).toBe(true);
		expect(app).toEqual({ text: '', ids: ['3'] });
		await expect.element(field()).toHaveFocus();
		await expect.element(option('three')).toHaveAttribute('aria-selected', 'true');
		await userEvent.click(option('one'));
		await userEvent.click(option('three'));
		expect(app.ids).toEqual(['1']);
		expect(onSelectedChange.mock.lastCall).toEqual([[items[1]]]);
	});

	it('closes with a click on an item with a single choice', async () => {
		const { app } = await draw();
		await type('{ArrowDown}');
		await userEvent.click(option('one'));
		expect(isOpen()).toBe(false);
		expect(app.text).toBe('one');
		await expect.element(field()).toHaveFocus();
	});

	it('keeps the ids it has no item for, and leaves them out of what it says', async () => {
		const onSelectedChange = vi.fn();
		const { app } = await draw({
			ids: ['gone'],
			menu: { onSelectedChange, selectionVariant: 'multiple' }
		});
		await type('{ArrowDown}', '{Enter}');
		expect(app.ids).toEqual(['gone', '0']);
		expect(onSelectedChange.mock.calls).toEqual([[[items[0]]]]);
	});

	it('does not choose an item that is disabled, or send the form', async () => {
		const sent = vi.fn();
		const { app } = await draw({
			items: items.map((item) => ({ ...item, disabled: item.id === '0' })),
			onsubmit: sent
		});
		await type('{ArrowDown}', '{Enter}');
		expect(app.ids).toEqual([]);
		expect(isOpen()).toBe(true);
		expect(sent).not.toHaveBeenCalled();
	});

	it('sends the form with Enter once it is closed, or has nothing to choose', async () => {
		const sent = vi.fn();
		await draw({ onsubmit: sent });
		await type('x', '{Enter}');
		expect(sent).toHaveBeenLastCalledWith('x');
		await press('{Backspace}', 'o', '{Enter}');
		expect(sent).toHaveBeenCalledTimes(1);
		await press('{Enter}');
		expect(sent).toHaveBeenLastCalledWith('one');
	});

	it('throws with several chosen and a single choice', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await expect(draw({ ids: ['1', '2', '3'] })).rejects.toThrow(
			'Autocomplete: selectionVariant "single" cannot be used with multiple selected items'
		);
	});

	it('draws what the app has of an item, which is part of its name', async () => {
		await draw({
			items: items.map((item) => ({ ...item, note: `no. ${item.id}` })),
			parts: ['leadingVisual', 'trailingVisual', 'description', 'children']
		});
		await type('{ArrowDown}');
		const first = page.getByRole('option', { name: 'zero! no. 0' });
		await expect.element(first).toHaveAccessibleDescription('no. 0');
		expect(first.element().querySelector('b')?.textContent).toBe('z');
	});

	it("gives an item's own fields to its snippets, and not to its element", async () => {
		await draw({ items: [{ ...items[0], note: 'x', color: 'red' } as (typeof items)[number]] });
		await type('{ArrowDown}');
		expect(options()[0].getAttributeNames()).not.toContain('color');
		expect(options()[0].getAttributeNames()).not.toContain('note');
	});
});

describe("Autocomplete.Menu's new item", () => {
	const newItem = (handleAddItem: () => void) => ({ id: 'new', text: 'Add it', handleAddItem });

	it('is last, and is added with what it is', async () => {
		const handleAddItem = vi.fn();
		const { app } = await draw({
			menu: { addNewItem: newItem(handleAddItem), selectionVariant: 'multiple' }
		});
		await type('z');
		expect(listed()).toEqual(['zero', 'Add it']);
		await userEvent.click(option('Add it'));
		expect(handleAddItem.mock.calls).toEqual([[{ id: 'new', text: 'Add it' }]]);
		expect(isOpen()).toBe(true);
		expect(app).toEqual({ text: '', ids: [] });
	});

	it('can be chosen or disabled, as the others', async () => {
		const handleAddItem = vi.fn();
		const addNewItem = { ...newItem(handleAddItem), disabled: true };
		await draw({ ids: ['new'], menu: { addNewItem, selectionVariant: 'multiple' } });
		await type('{ArrowUp}', '{ArrowUp}', '{Enter}');
		expect(active()).toBe('Add it');
		await expect.element(option('Add it')).toHaveAttribute('aria-selected', 'true');
		await expect.element(option('Add it')).toHaveAttribute('aria-disabled', 'true');
		expect(handleAddItem).not.toHaveBeenCalled();
	});

	it('closes the menu with a single choice, and leaves what was typed', async () => {
		const handleAddItem = vi.fn();
		const { app } = await draw({ menu: { addNewItem: newItem(handleAddItem) } });
		await type('x', '{Enter}');
		expect(handleAddItem).toHaveBeenCalledOnce();
		expect(isOpen()).toBe(false);
		expect(app).toEqual({ text: 'x', ids: [] });
	});
});

describe('An Autocomplete.Menu with nothing to choose from', () => {
	const said = () =>
		[...document.querySelectorAll<LiveRegionElement>('live-region')].map((region) =>
			region.getMessage('polite')
		);
	const nothing = 'No selectable options';

	it('says so, once it is open', async () => {
		await draw({ items: [] });
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(said()).toEqual([]);
		await type('{ArrowDown}');
		await expect.element(page.getByText(nothing).first()).toBeVisible();
		await expect.poll(() => said().map((words) => words?.trim())).toEqual([nothing]);
	});

	it('says so again for what is typed next', async () => {
		await draw();
		await type('x');
		await expect.poll(() => said().map((words) => words?.trim())).toEqual([nothing]);
		for (const region of document.querySelectorAll<LiveRegionElement>('live-region'))
			region.clear();
		for (const region of document.querySelectorAll<LiveRegionElement>('live-region'))
			for (const words of region.shadowRoot!.querySelectorAll('[aria-live]'))
				words.textContent = '';
		await press('y');
		await expect.poll(() => said().map((words) => words?.trim())).toEqual([nothing]);
	});

	it('says what the app has it say', async () => {
		const { rerender } = await draw({ menu: { emptyStateText: 'None' } });
		await type('x');
		const menu = document.getElementById('word-menu')!;
		expect(menu.textContent.trim()).toBe('None');
		await rerender({ menu: { emptyStateText: false } });
		expect(menu.textContent.trim()).toBe('');
	});

	it('says only that it loads while it does', async () => {
		const { rerender } = await draw({ items: [], menu: { loading: true } });
		await type('{ArrowDown}');
		expect(document.getElementById('word-menu')!.textContent.trim()).toBe('Loading');
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(said()).toEqual([]);
		await rerender({ items, menu: {} });
		await expect.poll(active).toBe('zero');
	});

	it('is what the input refers to, until there is a listbox', async () => {
		const { rerender } = await draw({ items: [] });
		const references = () => {
			const names = ['aria-controls', 'aria-owns'];
			const ids = names.map((name) => field().getAttribute(name)!);
			return ids.map((id) => document.getElementById(id) && id);
		};
		expect(references()).toEqual(['word-menu', 'word-menu']);
		await type('{ArrowDown}');
		expect(references()).toEqual(['word-menu', 'word-menu']);
		await rerender({ items });
		expect(references()).toEqual(['word-listbox', 'word-listbox']);
		await expect.element(page.getByRole('listbox', { name: 'Word' })).toBeVisible();
		await rerender({ menu: { loading: true } });
		expect(references()).toEqual(['word-menu', 'word-menu']);
		await rerender({ menu: {} });
		await press('{Escape}');
		expect(references()).toEqual(['word-menu', 'word-menu']);
	});
});

describe('Autocomplete.Overlay', () => {
	const overlay = () =>
		document.querySelector<HTMLElement>('[data-component="Autocomplete.Overlay"]')!;
	const box = (element: Element) => element.getBoundingClientRect();

	it('takes the props of an Overlay, and its own class and ref', async () => {
		await draw({ overlay: { class: 'mine', width: 'large', maxHeight: 'small' } });
		await type('t');
		expect(overlay().classList.contains('mine')).toBe(true);
		expect(getComputedStyle(overlay()).overflow).toBe('auto');
		expect(Math.round(box(overlay()).width)).toBe(480);
		expect(overlay().hasAttribute('data-max-height-small')).toBe(true);
	});

	it('is the ref of the app while it is open', async () => {
		let ref = $state.raw<HTMLElement | null>();
		await render(AutocompleteCase, {
			items,
			get ref() {
				return ref;
			},
			set ref(next) {
				ref = next;
			}
		});
		expect(ref).toBeUndefined();
		await type('t');
		expect(ref).toBe(overlay());
		await press('{Escape}');
		expect(ref).toBeNull();
	});

	it.each(['ltr', 'rtl'])('is below the start of the input in %s text', async (dir) => {
		document.documentElement.dir = dir;
		await draw();
		await type('t');
		const side = dir === 'rtl' ? 'right' : 'left';
		expect(Math.round(box(overlay())[side])).toBe(Math.round(box(field())[side]));
		expect(box(overlay()).top).toBeGreaterThan(box(field()).bottom);
	});

	it('is below another element it is given', async () => {
		const other = add('div');
		Object.assign(other.style, { marginInlineStart: '120px', width: '200px', height: '40px' });
		await draw({ overlay: { menuAnchorRef: other } });
		await type('t');
		expect(Math.round(box(overlay()).left)).toBe(Math.round(box(other).left));
	});

	it('scrolls to the item the arrow keys go to', async () => {
		const many = Array.from({ length: 40 }, (_, n) => ({ id: `${n}`, text: `item ${n}` }));
		await draw({ items: many, overlay: { maxHeight: 'small' } });
		await type('{ArrowDown}', '{ArrowUp}');
		expect(active()).toBe('item 39');
		const below = () => box(option('item 39')).bottom - box(overlay()).bottom;
		await expect.poll(below).toBeLessThanOrEqual(0);
	});

	it('closes with Escape or a click outside, and then tells the app', async () => {
		const [onEscape, onClickOutside] = [vi.fn(), vi.fn()];
		await draw({ overlay: { onEscape, onClickOutside } });
		await type('{ArrowDown}', '{Escape}');
		expect(onEscape).toHaveBeenCalledOnce();
		expect(isOpen()).toBe(false);
		await press('{ArrowDown}');
		const outside = add('p');
		outside.textContent = 'outside';
		await userEvent.click(outside);
		expect(onClickOutside).toHaveBeenCalledOnce();
		expect(isOpen()).toBe(false);
	});

	it('closes with a click that leaves the focus in the input, unless it is told not to', async () => {
		const onClickOutside = vi.fn();
		const outside = add('p');
		outside.textContent = 'outside';
		outside.addEventListener('mousedown', (event) => event.preventDefault());
		const { rerender } = await draw({ overlay: { onClickOutside, ignoreClickRefs: [outside] } });
		await type('{ArrowDown}');
		await userEvent.click(outside);
		expect(isOpen()).toBe(true);
		await rerender({ overlay: { onClickOutside } });
		await userEvent.click(outside);
		expect(isOpen()).toBe(false);
		expect(onClickOutside).toHaveBeenCalledOnce();
	});

	it('stays open with a press on what is beside its items', async () => {
		await draw({ items: [] });
		await type('{ArrowDown}');
		await userEvent.click(document.querySelector('#word-menu .EmptyStateWrapper')!);
		expect(isOpen()).toBe(true);
		await expect.element(field()).toHaveFocus();
	});
});

describe('Two Autocompletes with the same items', () => {
	it('each go to their own', async () => {
		await draw();
		await draw({ id: 'other' });
		const second = document.getElementById('other') as HTMLInputElement;
		second.focus();
		await press('{ArrowDown}', '{ArrowDown}');
		const at = document.getElementById(second.getAttribute('aria-activedescendant')!)!;
		expect(at.textContent.trim()).toBe('one');
		expect(at.closest('[role="listbox"]')!.id).toBe('other-listbox');
		expect(second.value).toBe('one');
	});
});

describe('An Autocomplete in a FormControl', () => {
	it('is labelled by it', async () => {
		await render(AutocompleteFieldCase);
		const input = page.getByLabelText('Word', { exact: true });
		await expect.element(input).toHaveAttribute('role', 'combobox');
		await type('z');
		await expect.element(page.getByRole('listbox', { name: 'Word' })).toBeVisible();
		expect(new Set([...document.querySelectorAll('[id]')].map(({ id }) => id)).size).toBe(
			document.querySelectorAll('[id]').length
		);
	});

	it('is described by its caption and its validation, and is required', async () => {
		await render(AutocompleteFieldCase, { required: true });
		const input = field('Word *');
		await expect.element(input).toHaveAccessibleDescription('Not a word A word one knows');
		await expect.element(input).toBeRequired();
		await expect.element(input).toBeInvalid();
	});

	it('has its own id where it is given one, as in Primer', async () => {
		const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(AutocompleteFieldCase, { id: 'own' });
		expect(document.querySelector('[role="combobox"]')!.id).toBe('own');
		expect(warned).toHaveBeenCalledOnce();
	});

	it('is disabled with it', async () => {
		await render(AutocompleteFieldCase, { disabled: true });
		await expect.element(field()).toBeDisabled();
	});
});

describe("Autocomplete's parts", () => {
	it.each(['Input', 'Overlay', 'Menu'] as const)('%s goes in an Autocomplete', async (part) => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const Part = Autocomplete[part] as unknown as Component<Record<string, unknown>>;
		await expect(render(Part, { items, 'aria-labelledby': 'label' })).rejects.toThrow(
			`Autocomplete.${part} goes in an Autocomplete.`
		);
	});
});

describe("Autocomplete's server markup", () => {
	it('is hydrated as it is', async () => {
		const warned = vi.spyOn(console, 'warn');
		const target = add('div');
		target.innerHTML = serverMarkup;
		const input = target.querySelector('input');
		const app = hydrate(AutocompleteCase, { target, props: served });
		await tick();
		expect(warned).not.toHaveBeenCalled();
		expect(target.querySelector('input')).toBe(input);
		await type('t');
		expect(listed()).toEqual(['two', 'three', 'twenty', 'twentyone']);
		await unmountApp(app);
	});

	it('keeps what was typed before it was hydrated', async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		target.querySelector('input')!.value = 'tw';
		const app = hydrate(AutocompleteCase, { target, props: served });
		await tick();
		expect(field().value).toBe('tw');
		await type('{ArrowDown}');
		expect(listed()).toEqual(['two', 'twenty', 'twentyone']);
		await unmountApp(app);
	});
});
