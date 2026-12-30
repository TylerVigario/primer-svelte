import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { LiveRegionElement } from '@primer/live-region-element';
import { hydrate, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { asDrawn, asPorted, primerMarkup, textareas } from '../../testing/TextareaMarkup.js';
import primerStyles from '../../testing/TextareaPrimer.css?raw';
import serverMarkup from '../../testing/Textarea.server.txt?raw';
import { Textarea } from './index.js';
import TextareaCase from './TextareaCase.test.svelte';
import TextareaInFormControl from './TextareaInFormControl.test.svelte';
import TextareaLoose from './TextareaLoose.test.svelte';
import TextareaPage from './TextareaPage.test.svelte';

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
	vi.useRealTimers();
	vi.restoreAllMocks();
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
});

const around = () => document.querySelector<HTMLElement>('.around')!;
const textarea = () => document.querySelector('textarea')!;
const box = () => document.querySelector<HTMLElement>('[data-component="TextInput"]')!;
const counter = () => document.querySelector('.CharacterCounter');
const count = () => counter()?.textContent.replace(/\s+/g, ' ').trim();
const bound = () => page.getByTestId('value');
/** What describes the textarea, as it is said. */
const description = () =>
	(textarea().getAttribute('aria-describedby') ?? '')
		.split(' ')
		.filter(Boolean)
		.map((id) => document.getElementById(id)!.textContent.replace(/\s+/g, ' ').trim());

describe('Textarea, as Primer draws it', () => {
	it.each(Object.keys(textareas))('%s', async (name) => {
		await render(TextareaCase, { own: textareas[name] });
		expect(asDrawn(around().innerHTML)).toBe(asPorted(primerMarkup[name]));
	});

	/** Primer's own markup, drawn beside the port's, with the class of each of its parts. */
	it.each(Object.keys(textareas))('%s, in its styles', async (name) => {
		await render(TextareaCase, { own: textareas[name] });
		const beside = around().cloneNode() as HTMLElement;
		beside.innerHTML = primerMarkup[name];
		around().after(beside);
		added.push(beside);

		const parts = (root: HTMLElement) =>
			[...root.querySelectorAll('*')].filter(
				(part) => !part.closest('[class*="InternalVisuallyHidden"]') && !part.matches('svg *')
			);
		const own = parts(around());
		const theirs = parts(beside);
		expect(own.length).toBe(theirs.length);
		for (const [index, part] of own.entries()) {
			for (const pseudo of [undefined, '::placeholder']) {
				const [its, primers] = [part, theirs[index]].map((one) => getComputedStyle(one, pseudo));
				for (const property of its) {
					expect(its.getPropertyValue(property), `${part.className} ${pseudo} ${property}`).toBe(
						primers.getPropertyValue(property)
					);
				}
			}
		}
	});

	it('is outlined while it has the focus', async () => {
		await render(TextareaCase);
		const ring = () => getComputedStyle(box()).outlineStyle;
		expect(ring()).toBe('none');
		textarea().focus();
		await expect.poll(ring).toBe('solid');
		expect(getComputedStyle(textarea()).outlineStyle).toBe('none');
	});
});

describe("Textarea's value", () => {
	it('is bound to what is typed, and to what the app sets', async () => {
		await render(TextareaPage, { start: 'Milk', next: 'Cream\nSugar' });
		expect(textarea().value).toBe('Milk');
		await userEvent.fill(textarea(), 'Milk\nSalt');
		await expect.element(bound()).toHaveTextContent(String.raw`"Milk\nSalt"`);
		await page.getByRole('button', { name: 'Set' }).click();
		expect(textarea().value).toBe('Cream\nSugar');
	});

	it.each([[null], [undefined], ['']])('is empty once the app sets it to %s', async (next) => {
		await render(TextareaPage, {
			start: 'Milk',
			next,
			own: { characterLimit: 9, defaultValue: 'Cream' }
		});
		expect(count()).toBe('5 characters remaining');
		await page.getByRole('button', { name: 'Set' }).click();
		expect(textarea().value).toBe('');
		expect(count()).toBe('9 characters remaining');
	});

	it("is the defaultValue's at first, and once the form is reset", async () => {
		await render(TextareaPage, { own: { defaultValue: 'Milk', characterLimit: 5 } });
		await expect.element(bound()).toHaveTextContent('"Milk"');
		await userEvent.fill(textarea(), 'Milkshake');
		expect(count()).toBe('4 characters over');
		expect(textarea().getAttribute('aria-invalid')).toBe('true');
		await page.getByRole('button', { name: 'Reset' }).click();
		await expect.element(bound()).toHaveTextContent('"Milk"');
		expect(textarea().value).toBe('Milk');
		expect(count()).toBe('1 character remaining');
		expect(textarea().getAttribute('aria-invalid')).toBe('false');
	});

	it('can be typed in without being bound', async () => {
		await render(TextareaLoose, { start: 'Milk' });
		await userEvent.type(textarea(), 'y');
		expect(textarea().value).toBe('Milky');
		await page.getByRole('button', { name: 'Limit' }).click();
		expect(textarea().value).toBe('Milky');
		expect(count()).toBe('0 characters remaining');
		await page.getByRole('button', { name: 'Set' }).click();
		expect(textarea().value).toBe('Cream');
	});

	/** Hydrates the page the server has drawn, once this is done to its textarea. */
	async function hydrated(html: string, before?: (drawn: HTMLTextAreaElement) => Promise<void>) {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = html;
		const drawn = textarea();
		await before?.(drawn);
		const typed = drawn.value;
		const props = { own: { characterLimit: 5, defaultValue: 'Milk' } };
		const app = hydrate(TextareaPage, { target, props });
		await tick();
		expect(textarea()).toBe(drawn);
		expect(drawn.value).toBe(typed);
		return () => unmount(app);
	}

	it('keeps and counts what was typed before the page hydrated', async () => {
		const remove = await hydrated(serverMarkup, (drawn) => userEvent.fill(drawn, 'Milkshake'));
		expect(textarea().value).toBe('Milkshake');
		await expect.element(bound()).toHaveTextContent('"Milkshake"');
		expect(count()).toBe('4 characters over');
		await remove();
	});

	it('has the blank line its text starts with once the page hydrates, which HTML drops', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const app = hydrate(TextareaPage, {
			target,
			props: { start: '\nMilk', own: { characterLimit: 5 } }
		});
		await tick();
		expect(textarea().value).toBe('\nMilk');
		expect(count()).toBe('0 characters remaining');
		await unmount(app);
	});

	it('is as the server has drawn it, once the page hydrates', async () => {
		const remove = await hydrated(serverMarkup);
		expect(textarea().value).toBe('Milk');
		await expect.element(bound()).toHaveTextContent('"Milk"');
		expect(count()).toBe('1 character remaining');
		await remove();
	});
});

describe("Textarea's characterLimit", () => {
	it('counts the characters left, and those over', async () => {
		await render(Textarea, { characterLimit: 3 });
		expect(count()).toBe('3 characters remaining');
		for (const [text, said, isOver] of [
			['ab', '1 character remaining', false],
			['a\nb', '0 characters remaining', false],
			['abcd', '1 character over', true],
			['abcde', '2 characters over', true],
			['abc', '0 characters remaining', false]
		] as const) {
			await userEvent.fill(textarea(), text);
			expect(count()).toBe(said);
			expect(textarea().getAttribute('aria-invalid')).toBe(String(isOver));
			expect(box().dataset.validation).toBe(isOver ? 'error' : undefined);
			expect(counter()!.querySelector('svg') !== null).toBe(isOver);
		}
	});

	it('can be 0', async () => {
		await render(Textarea, { characterLimit: 0 });
		expect(count()).toBe('0 characters remaining');
		expect(description()).toEqual(['You can enter up to 0 characters']);
		await userEvent.fill(textarea(), 'a');
		expect(count()).toBe('1 character over');
	});

	it('gives way to the app for aria-invalid only', async () => {
		await render(Textarea, {
			characterLimit: 1,
			value: 'ab',
			validationStatus: 'success',
			'aria-invalid': 'false'
		});
		expect(box().dataset.validation).toBe('error');
		expect(textarea().getAttribute('aria-invalid')).toBe('false');
	});

	it('describes it after the app does, with how many are over', async () => {
		added.push(document.body.appendChild(document.createElement('p')));
		Object.assign(added[added.length - 1], { id: 'note', textContent: 'A note' });
		const { rerender } = await render(Textarea, {
			'aria-describedby': 'note',
			characterLimit: 2,
			value: 'ab'
		});
		const said = ['A note', 'You can enter up to 2 characters'];
		expect(description()).toEqual(said);
		await rerender({ value: 'abc' });
		expect(description()).toEqual([...said, '1 character over']);
		await rerender({ characterLimit: undefined });
		expect(description()).toEqual(['A note']);
		await rerender({ 'aria-describedby': undefined });
		expect(textarea().hasAttribute('aria-describedby')).toBe(false);
	});

	it('has screen readers say the count half a second after it last changed', async () => {
		vi.useFakeTimers();
		const said = () =>
			[...document.querySelectorAll<LiveRegionElement>('live-region')].map((region) =>
				region.getMessage('polite')
			);
		const { rerender } = await render(Textarea, { characterLimit: 5, value: '' });
		await vi.advanceTimersByTimeAsync(2000);
		expect(said()).toEqual([]);
		await rerender({ value: 'ab' });
		await vi.advanceTimersByTimeAsync(480);
		expect(said().filter(Boolean)).toEqual([]);
		await vi.advanceTimersByTimeAsync(200);
		expect(said()).toEqual(['3 characters remaining']);
	});
});

describe("Textarea's size", () => {
	const long =
		'A sentence that goes on to several lines in a textarea of thirty characters. '.repeat(3);
	const size = () => [box().offsetWidth, box().offsetHeight];

	it('grows with its text in height only, with autoSize', async () => {
		const { rerender } = await render(Textarea, { autoSize: true, value: '' });
		const [width, height] = size();
		expect(width).toBeGreaterThan(200);
		// Without the 12 pixels above and below its text, and the box's border.
		const line = height - 26;
		expect(line).toBeGreaterThan(12);
		expect(line).toBeLessThan(24);
		await rerender({ value: 'Milk\nCream\nSugar' });
		expect(box().offsetWidth).toBe(width);
		expect(Math.abs(box().offsetHeight - 26 - 3 * line)).toBeLessThanOrEqual(2);
		await rerender({ value: long });
		expect(box().offsetWidth).toBe(width);
		expect(box().offsetHeight).toBeGreaterThan(120);
		expect(textarea().scrollHeight).toBe(textarea().clientHeight);
		await rerender({ value: '' });
		expect(size()).toEqual([width, height]);
	});

	it('is as wide as its cols say with autoSize, and as what it is in with block', async () => {
		const { rerender } = await render(Textarea, { autoSize: true, cols: 20 });
		const room = () => textarea().clientWidth - 24;
		const twenty = room();
		await rerender({ cols: 40 });
		expect(Math.abs(room() - 2 * twenty)).toBeLessThanOrEqual(1);
		await rerender({ block: true });
		expect(box().offsetWidth).toBe(1000);
		expect(textarea().offsetWidth).toBe(998);
	});

	it.each([[true], [false]])('fits what it is in, with autoSize %s', async (autoSize) => {
		await page.viewport(320, 720);
		await render(TextareaCase, { own: { autoSize, cols: 90, value: long } });
		const { style } = around().parentElement!;
		for (const display of ['block', 'flex', 'grid', 'inline-block']) {
			Object.assign(style, { display, width: display === 'inline-block' ? 'auto' : '320px' });
			expect(box().offsetWidth, display).toBe(320);
			expect(textarea().offsetWidth, display).toBe(318);
			expect(document.documentElement.scrollWidth, display).toBe(320);
		}
	});

	it('is as wide with autoSize in what is as wide as what is in it', async () => {
		const { rerender } = await render(TextareaCase, { own: { autoSize: true, value: '' } });
		const { width } = box().getBoundingClientRect();
		around().style.display = 'inline-block';
		expect(box().getBoundingClientRect().width).toBeCloseTo(width, 1);
		await rerender({ own: { autoSize: true, value: long } });
		expect(box().getBoundingClientRect().width).toBeCloseTo(width, 1);
	});

	it('stays between its heights, over which the style the app gives it goes', async () => {
		const { rerender } = await render(Textarea, {
			autoSize: true,
			minHeight: 80,
			maxHeight: 100,
			value: ''
		});
		expect(textarea().offsetHeight).toBe(80);
		await rerender({ value: long });
		expect(textarea().offsetHeight).toBe(100);
		await rerender({ style: 'max-height: 90px' });
		expect(textarea().offsetHeight).toBe(90);
	});

	it('can be as the user has resized it', async () => {
		await render(Textarea, { autoSize: true });
		// As the browser does once its corner is dragged.
		Object.assign(textarea().style, { width: '400px', height: '90px' });
		expect(size()).toEqual([402, 92]);
	});
});

describe('Textarea in a FormControl', () => {
	it('is labelled and described by it', async () => {
		await render(TextareaInFormControl, { own: { validationStatus: 'error', characterLimit: 5 } });
		await expect.element(page.getByRole('textbox', { name: 'Notes' })).toBeInTheDocument();
		expect(description()).toEqual([
			'Too short',
			'As on the label',
			'You can enter up to 5 characters'
		]);
	});

	it('is disabled with it, and required with it', async () => {
		await render(TextareaInFormControl, {
			control: { disabled: true, required: true },
			own: { validationStatus: 'error' }
		});
		expect(textarea().disabled).toBe(true);
		expect(textarea().getAttribute('aria-required')).toBe('true');
		expect(textarea().required).toBe(false);
		expect(getComputedStyle(textarea()).resize).toBe('none');
	});

	it('warns of what should be given to it, and of a status it lacks', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(TextareaInFormControl, { own: { id: 'mine', disabled: true, required: true } });
		const said = warn.mock.calls.map(([, message]) => String(message));
		for (const prop of ['id', 'disabled', 'required'])
			expect(said.filter((message) => message.includes(`'${prop}' prop directly`)).length).toBe(1);
		expect(said.filter((message) => message.includes('validationStatus')).length).toBe(1);
		expect(said.length).toBe(4);
	});
});

it("calls the app's handlers for a textarea", async () => {
	const oninput = vi.fn();
	const onfocus = vi.fn();
	await render(Textarea, { oninput, onfocus });
	await userEvent.type(textarea(), 'ab');
	expect(oninput).toHaveBeenCalledTimes(2);
	expect(onfocus).toHaveBeenCalledTimes(1);
});
