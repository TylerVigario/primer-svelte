import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { LiveRegionElement } from '@primer/live-region-element';
import { createRawSnippet, hydrate, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import tooltipStyles from '../../testing/TooltipPrimer.css?raw';
import { asDrawn, asPorted, inputs, primerMarkup } from '../../testing/TextInputMarkup.js';
import primerStyles from '../../testing/TextInputPrimer.css?raw';
import serverMarkup from '../../testing/TextInput.server.txt?raw';
import { TextInput } from './index.js';
import TextInputCaseTest from './TextInputCase.test.svelte';
import TextInputInFormControl from './TextInputInFormControl.test.svelte';
import TextInputLoose from './TextInputLoose.test.svelte';
import TextInputPage from './TextInputPage.test.svelte';
import type { TextInputProps } from './types.js';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = `* { box-sizing: border-box; } body { margin: 0; } ${buttonStyles} ${tooltipStyles} ${primerStyles}`;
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
	document.documentElement.removeAttribute('dir');
});

const around = () => document.querySelector<HTMLElement>('.around')!;

describe('TextInput, as Primer draws it', () => {
	it.each(Object.keys(inputs))('%s', async (name) => {
		await render(TextInputCaseTest, inputs[name]);
		expect(asDrawn(around().innerHTML)).toBe(asPorted(primerMarkup[name]));
	});

	/** Primer's own markup, drawn beside the port's, with the class of each of its parts. */
	it.each(Object.keys(inputs))('%s, in its styles', async (name) => {
		await render(TextInputCaseTest, inputs[name]);
		const beside = around().cloneNode() as HTMLElement;
		beside.innerHTML = primerMarkup[name];
		// Primer's class for the tooltip of an action with text, which always shows it.
		for (const tip of beside.querySelectorAll('[role=tooltip]')) tip.className = tip.classList[0];
		// The port keeps room for a spinner that may come.
		if (beside.querySelector('[data-component="TextInput.TrailingVisual"]')) {
			beside.firstElementChild!.removeAttribute('data-no-trailing-visual');
			beside.firstElementChild!.setAttribute('data-trailing-visual', 'true');
		}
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
			for (const pseudo of [undefined, '::placeholder', '::after']) {
				const [its, primers] = [part, theirs[index]].map((one) => getComputedStyle(one, pseudo));
				for (const property of its) {
					// The port has spans for Primer's divs, and its spinners started at another time.
					if (/^(unicode-bidi|animation.*|transform)$/.test(property)) continue;
					expect(its.getPropertyValue(property), `${part.className} ${pseudo} ${property}`).toBe(
						primers.getPropertyValue(property)
					);
				}
			}
		}
	});
});

const input = () => document.querySelector<HTMLInputElement>('[data-component="input"]')!;
const box = () => document.querySelector<HTMLElement>('[data-component="TextInput"]')!;
const actionButton = () =>
	document.querySelector<HTMLButtonElement>('[data-component="TextInput.Action"] button')!;
const count = () =>
	document
		.querySelector('[data-component="TextInput.CharacterCounter"]')
		?.textContent.replace(/\s+/g, ' ')
		.trim();
const bound = () => page.getByTestId('value');
const hasRing = () => getComputedStyle(box()).outlineStyle === 'solid';
/** What describes the input, as it is said. */
const description = () =>
	(input().getAttribute('aria-describedby') ?? '')
		.split(' ')
		.filter(Boolean)
		.map((id) => document.getElementById(id)!.textContent.replace(/\s+/g, ' ').trim());
const words = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

describe("TextInput's value", () => {
	it('is bound to what is typed, and to what the app sets', async () => {
		await render(TextInputPage, { start: 'Milk', next: 'Cream' });
		expect(input().value).toBe('Milk');
		await userEvent.type(input(), 'y');
		expect(input().value).toBe('Milky');
		await expect.element(bound()).toHaveTextContent('"Milky"');
		await page.getByRole('button', { name: 'Set' }).click();
		expect(input().value).toBe('Cream');
	});

	it.each([[null], [undefined], ['']])('is empty once the app sets it to %s', async (next) => {
		await render(TextInputPage, {
			start: 'Milk',
			next,
			own: { characterLimit: 9, defaultValue: 'Cream' }
		});
		await userEvent.type(input(), 'y');
		expect(count()).toBe('4 characters remaining');
		await page.getByRole('button', { name: 'Set' }).click();
		expect(input().value).toBe('');
		expect(count()).toBe('9 characters remaining');
	});

	it('is a number for an input of that type, and null when it is empty', async () => {
		await render(TextInputPage, { start: 5, own: { type: 'number' } });
		await userEvent.type(input(), '2');
		await expect.element(bound()).toHaveTextContent('52');
		await userEvent.clear(input());
		await expect.element(bound()).toHaveTextContent('null');
	});

	it("is the defaultValue's at first, and once the form is reset", async () => {
		await render(TextInputPage, { own: { defaultValue: 'Milk', characterLimit: 5 } });
		await expect.element(bound()).toHaveTextContent('"Milk"');
		await userEvent.fill(input(), 'Milkshake');
		expect(count()).toBe('4 characters over');
		expect(input().getAttribute('aria-invalid')).toBe('true');
		await page.getByRole('button', { name: 'Reset' }).click();
		await expect.element(bound()).toHaveTextContent('"Milk"');
		expect(input().value).toBe('Milk');
		expect(count()).toBe('1 character remaining');
		expect(input().hasAttribute('aria-invalid')).toBe(false);
	});

	it('can be typed in without being bound', async () => {
		await render(TextInputLoose, { start: 'Milk' });
		await userEvent.type(input(), 'y');
		expect(input().value).toBe('Milky');
		await page.getByRole('button', { name: 'Limit' }).click();
		expect(input().value).toBe('Milky');
		expect(count()).toBe('0 characters remaining');
		await page.getByRole('button', { name: 'Set' }).click();
		expect(input().value).toBe('Cream');
	});
});

describe('TextInput, as the page hydrates', () => {
	const limited = { characterLimit: 5, defaultValue: 'Milk' };

	async function hydrated(before: () => Promise<void> | void, props: object) {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const drawn = input();
		await before();
		const typed = drawn.value;
		const app = hydrate(TextInputPage, { target, props });
		await tick();
		expect(input()).toBe(drawn);
		expect(drawn.value).toBe(typed);
		return () => unmount(app);
	}

	it('keeps and counts what was typed before', async () => {
		const remove = await hydrated(() => userEvent.fill(input(), 'Milkshake'), {
			own: limited,
			act: () => {}
		});
		expect(input().value).toBe('Milkshake');
		await expect.element(bound()).toHaveTextContent('"Milkshake"');
		expect(count()).toBe('4 characters over');
		await remove();
	});

	it('is outlined where it has the focus already', async () => {
		const remove = await hydrated(() => input().focus(), { own: limited, act: () => {} });
		await expect.poll(hasRing).toBe(true);
		actionButton().focus();
		await expect.poll(hasRing).toBe(false);
		await remove();
	});
});

describe("TextInput's characterLimit", () => {
	it('counts the characters left, and those over', async () => {
		await render(TextInput, { characterLimit: 3 });
		expect(count()).toBe('3 characters remaining');
		for (const [key, said, invalid] of [
			['a', '2 characters remaining', null],
			['b', '1 character remaining', null],
			['c', '0 characters remaining', null],
			['d', '1 character over', 'true'],
			['e', '2 characters over', 'true'],
			['{Backspace}', '1 character over', 'true'],
			['{Backspace}', '0 characters remaining', null]
		] as const) {
			await userEvent.type(input(), key);
			expect(count()).toBe(said);
			expect(input().getAttribute('aria-invalid')).toBe(invalid);
			expect(box().dataset.validation).toBe(invalid ? 'error' : undefined);
			const icon = document.querySelector('[data-component="TextInput.CharacterCounter"] svg');
			expect(icon !== null).toBe(invalid !== null);
		}
	});

	it('counts what is there already once it is given', async () => {
		await render(TextInputLoose);
		await userEvent.type(input(), 'Milkshake');
		expect(count()).toBeUndefined();
		await page.getByRole('button', { name: 'Limit' }).click();
		expect(count()).toBe('4 characters over');
	});

	it('can be 0', async () => {
		await render(TextInput, { characterLimit: 0 });
		expect(count()).toBe('0 characters remaining');
		expect(description()).toEqual(['You can enter up to 0 characters']);
		await userEvent.type(input(), 'a');
		expect(count()).toBe('1 character over');
	});

	it('gives way to the app for aria-invalid only', async () => {
		await render(TextInput, {
			characterLimit: 1,
			value: 'ab',
			validationStatus: 'success',
			'aria-invalid': 'false'
		});
		expect(box().dataset.validation).toBe('error');
		expect(input().getAttribute('aria-invalid')).toBe('false');
	});

	it('has screen readers say the count half a second after it last changed', async () => {
		vi.useFakeTimers();
		const said = () =>
			[...document.querySelectorAll<LiveRegionElement>('live-region')].map((region) =>
				region.getMessage('polite')
			);
		const { rerender } = await render(TextInput, { characterLimit: 5, value: '' });
		await vi.advanceTimersByTimeAsync(2000);
		expect(said()).toEqual([]);
		await rerender({ value: 'a' });
		// A new live region waits before it says anything.
		await vi.advanceTimersByTimeAsync(300);
		await rerender({ value: 'ab' });
		await vi.advanceTimersByTimeAsync(480);
		expect(said().filter(Boolean)).toEqual([]);
		await vi.advanceTimersByTimeAsync(200);
		expect(said()).toEqual(['3 characters remaining']);
	});
});

describe("TextInput's description", () => {
	it("is the app's first, then its visuals, its loading and its limit", async () => {
		added.push(document.body.appendChild(document.createElement('p')));
		added[added.length - 1].id = 'note';
		added[added.length - 1].textContent = 'A note';
		const all: TextInputProps = {
			'aria-describedby': 'note',
			leadingVisual: '$',
			trailingVisual: words('a kilo'),
			loading: true,
			loaderPosition: 'trailing',
			loaderText: 'Loading the price',
			characterLimit: 2
		};
		const { rerender } = await render(TextInput, { ...all, value: 'ab' });
		const said = ['A note', '$', 'a kilo', 'Loading the price', 'You can enter up to 2 characters'];
		expect(description()).toEqual(said);
		await rerender({ value: 'abc' });
		expect(description()).toEqual([...said, '1 character over']);
		await rerender({ loading: false, characterLimit: undefined });
		expect(description()).toEqual(said.slice(0, 3));
	});

	it('is none without any of them', async () => {
		await render(TextInput, { loading: false });
		expect(input().hasAttribute('aria-describedby')).toBe(false);
	});
});

describe("TextInput's box", () => {
	it.each(['leading', 'trailing'])(
		'gives the input the focus when its %s visual is clicked',
		async (side) => {
			await render(TextInput, { [`${side}Visual`]: words('kg') });
			await page.getByText('kg').click();
			expect(document.activeElement).toBe(input());
		}
	);

	it('gives the input the focus when its padding is clicked, wherever the focus is', async () => {
		await render(TextInputPage, { own: { leadingVisual: '$' } });
		document.getElementById('results')!.focus();
		box().click();
		expect(document.activeElement).toBe(input());
	});

	it('gives the input the focus in a shadow root', async () => {
		const host = document.body.appendChild(document.createElement('div'));
		added.push(host);
		const root = host.attachShadow({ mode: 'open' });
		const target = root.appendChild(document.createElement('div'));
		const before = root.insertBefore(document.createElement('button'), target);
		const drawn = await render(TextInput, { target, props: { leadingVisual: words('kg') } });
		before.focus();
		target.querySelector<HTMLElement>('.TextInput-icon span')!.click();
		expect(root.activeElement).toBe(before);
		before.blur();
		target.querySelector<HTMLElement>('.TextInput-icon span')!.click();
		expect(root.activeElement).toBe(target.querySelector('input'));
		await drawn.unmount();
	});

	it.each([
		['text', 1],
		['date', 0],
		['time', 0],
		['datetime-local', 0]
	])('focuses an input of type %s %s times when it is clicked itself', async (type, times) => {
		await render(TextInput, { type });
		const focus = vi.spyOn(input(), 'focus');
		input().click();
		expect(focus).toHaveBeenCalledTimes(times);
	});

	it('gives a date the focus when beside it is clicked', async () => {
		await render(TextInput, { type: 'date', leadingVisual: words('on') });
		await page.getByText('on').click();
		expect(document.activeElement).toBe(input());
	});

	it('gives the input the focus after an action, unless that moved it elsewhere', async () => {
		const results = () => document.getElementById('results')!;
		const { rerender } = await render(TextInputPage, { act: () => {} });
		await userEvent.click(actionButton());
		expect(document.activeElement).toBe(input());
		actionButton().focus();
		await userEvent.keyboard('{Enter}');
		expect(document.activeElement).toBe(input());

		await rerender({ act: () => results().focus() });
		await userEvent.click(actionButton());
		expect(document.activeElement).toBe(results());
		actionButton().focus();
		await userEvent.keyboard('{Enter}');
		expect(document.activeElement).toBe(results());
	});

	it('is outlined while the input has the focus, and not while its action has', async () => {
		await render(TextInputPage, { act: () => {} });
		expect(hasRing()).toBe(false);
		input().focus();
		await expect.poll(hasRing).toBe(true);
		// The box has the outline, and not the input.
		expect(getComputedStyle(input()).outlineStyle).toBe('none');
		actionButton().focus();
		await expect.poll(hasRing).toBe(false);
	});

	it('says that it is busy while loading', async () => {
		const { rerender } = await render(TextInput, {});
		expect(box().getAttribute('aria-busy')).toBe('false');
		await rerender({ loading: true });
		expect(box().getAttribute('aria-busy')).toBe('true');
	});

	it('is as wide while loading as before', async () => {
		for (const given of [{}, { trailingVisual: 'kg' }, { leadingVisual: '$' }]) {
			const { rerender, unmount: remove } = await render(TextInput, { ...given, loading: false });
			const widths = () => {
				const { paddingLeft, paddingRight } = getComputedStyle(input());
				return [box(), input()]
					.map((part) => part.getBoundingClientRect().width)
					.concat(parseFloat(paddingLeft), parseFloat(paddingRight));
			};
			const before = widths();
			await rerender({ loading: true });
			expect(widths()).toEqual(before);
			await remove();
		}
	});

	/** Where the box and each part of it are, from where the box starts. */
	function places() {
		const { left, right } = box().getBoundingClientRect();
		const isRtl = document.documentElement.dir === 'rtl';
		return [box(), ...box().querySelectorAll('*')]
			.filter(
				(part) => !part.closest('.InternalVisuallyHidden, [popover]') && !part.matches('svg *')
			)
			.map((part) => {
				const rect = part.getBoundingClientRect();
				const start = isRtl ? right - rect.right : rect.left - left;
				const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(part);
				const [from, width] = [start, rect.width].map((length) => Math.round(length * 10) / 10);
				return `${part.tagName} ${from} ${width} ${paddingInlineStart} ${paddingInlineEnd}`;
			});
	}

	const turned: typeof inputs = {
		...inputs,
		'loading, with a long text last': { own: { loading: true }, trailing: 'kilograms' },
		'loading, with a long text first': { own: { loading: true }, leading: 'kilograms' }
	};

	it.each(Object.keys(turned))('is the other way round in right-to-left text: %s', async (name) => {
		await render(TextInputCaseTest, turned[name]);
		// A spinner turns, and Safari's own width for an input is a pixel less in right-to-left text.
		added.push(document.head.appendChild(document.createElement('style')));
		added[added.length - 1].textContent =
			'svg { animation: none !important; } input { width: 150px !important; }';
		const before = places();
		document.documentElement.dir = 'rtl';
		expect(places()).toEqual(before);
	});

	it('has larger text on a narrow iPhone, which would otherwise zoom in on it', () => {
		const rules = [...document.styleSheets]
			.map((sheet) => sheet.ownerNode?.textContent ?? '')
			.filter((text) => text.includes('.TextInputBaseWrapper.svelte-'))
			.join('')
			.match(
				/@media screen and \(max-width: calc\(48rem - 0\.02px\)\)\s*{\s*@supports \(-webkit-touch-callout: none\)\s*{\s*font-size: var\(--text-body-size-large\)/g
			);
		// By default, and for a small size and variant.
		expect(rules?.length).toBe(3);
	});
});

describe('TextInput.Action', () => {
	const icon = words('icon');

	it('can be named by another element', async () => {
		const label = document.body.appendChild(document.createElement('span'));
		label.id = 'act';
		label.textContent = 'Search the foods';
		added.push(label);
		const { rerender } = await render(TextInput.Action, { icon, 'aria-labelledby': 'act' });
		await expect
			.element(page.getByRole('button', { name: 'Search the foods' }))
			.toHaveTextContent('icon');
		await rerender({ icon: undefined, children: words('Search') });
		await expect
			.element(page.getByRole('button', { name: 'Search the foods' }))
			.toHaveTextContent('Search');
	});

	it('shows the tooltip of one with text only while it has the focus, where it says', async () => {
		await page.viewport(600, 400);
		await render(TextInputPage, {
			action: { children: words('Clear'), 'aria-label': 'Empties the name', tooltipDirection: 'e' }
		});
		const tip = () => document.querySelector<HTMLElement>('[role=tooltip]')!;
		expect(getComputedStyle(tip()).display).toBe('none');
		await userEvent.keyboard('{F8}');
		actionButton().focus();
		await expect.poll(() => getComputedStyle(tip()).display).toBe('block');
		expect(tip().dataset.direction).toBe('e');
		expect(tip().getBoundingClientRect().left).toBeGreaterThan(
			actionButton().getBoundingClientRect().right - 1
		);
		await expect
			.element(page.getByRole('button', { name: 'Clear', exact: true }))
			.toHaveAccessibleDescription('Empties the name');
	});

	it('gets darker while the pointer is on it, but not when it is disabled', async () => {
		const muted = 'rgb(89, 99, 110)';
		const dark = 'rgb(31, 35, 40)';
		const disabled = 'rgb(129, 139, 152)';
		for (const [action, atRest, hovered] of [
			[{}, muted, dark],
			[{ children: words('Clear') }, muted, dark],
			[{ disabled: true }, disabled, disabled],
			[{ children: words('Clear'), disabled: true }, disabled, disabled]
		] as const) {
			const { unmount: remove } = await render(TextInputPage, { action });
			const color = () => {
				for (const animation of actionButton().getAnimations()) animation.finish();
				return getComputedStyle(actionButton()).color;
			};
			await userEvent.hover(input());
			expect(color()).toBe(atRest);
			await userEvent.hover(actionButton(), { force: true });
			expect(actionButton().matches(':hover')).toBe(true);
			expect(color()).toBe(hovered);
			await remove();
		}
	});

	it('has its tooltip where tooltipDirection says, with an icon too', async () => {
		await render(TextInputPage, { action: { tooltipDirection: 'e' } });
		await userEvent.keyboard('{F8}');
		actionButton().focus();
		const tip = document.querySelector<HTMLElement>('[role=tooltip], [popover]')!;
		await expect.poll(() => getComputedStyle(tip).display).toBe('block');
		expect(tip.dataset.direction).toBe('e');
	});

	it("gives its button the app's attributes, whatever is in it", async () => {
		const onclick = vi.fn();
		for (const own of [
			{},
			{ children: words('Clear') },
			{ children: words('Clear'), 'aria-label': undefined }
		]) {
			const { unmount: remove } = await render(TextInputPage, {
				action: { ...own, onclick, 'data-testid': 'act' }
			});
			await page.getByTestId('act').click();
			expect(actionButton().dataset.testid).toBe('act');
			expect(onclick).toHaveBeenCalledOnce();
			onclick.mockClear();
			await remove();
		}
	});

	it('has no tooltip while it is disabled', async () => {
		const action = { children: words('Clear'), 'aria-label': 'Empties the name' };
		const { rerender } = await render(TextInputPage, { action: { ...action, disabled: true } });
		expect(actionButton().disabled).toBe(true);
		expect(document.querySelector('[role=tooltip]')).toBeNull();
		await rerender({ action });
		expect(actionButton().disabled).toBe(false);
		expect(document.querySelector('[role=tooltip]')!.textContent).toBe('Empties the name');
	});

	it('keeps a description of its own beside its tooltip', async () => {
		await render(TextInputPage, {
			action: {
				children: words('Clear'),
				'aria-label': 'Empties the name',
				'aria-describedby': 'results'
			}
		});
		await expect
			.element(page.getByRole('button', { name: 'Clear', exact: true }))
			.toHaveAccessibleDescription('Results Empties the name');
	});

	it('warns of one without a name', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { rerender } = await render(TextInput.Action, { icon });
		expect(warn.mock.calls).toEqual([
			[
				'Warning:',
				'Use the `aria-label` prop to provide an accessible label for assistive technology'
			]
		]);
		for (const named of [
			{ 'aria-label': 'Act' },
			{ 'aria-labelledby': 'act' },
			{ children: words('Act') }
		])
			await rerender({
				'aria-label': undefined,
				'aria-labelledby': undefined,
				children: undefined,
				...named
			});
		expect(warn).toHaveBeenCalledTimes(1);
	});

	it("doesn't send the form it is in", async () => {
		await render(TextInputPage, { act: () => {} });
		const submit = vi.fn((event: Event) => event.preventDefault());
		document.querySelector('form')!.addEventListener('submit', submit);
		await userEvent.click(actionButton());
		expect(submit).not.toHaveBeenCalled();
	});

	describe.runIf(server.browser === 'chromium')('on a touch screen', () => {
		afterEach(async () => {
			await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: false });
		});

		it.each(['small', 'medium', 'large'] as const)(
			'takes a touch as high as its input: %s',
			async (size) => {
				await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: true });
				expect(matchMedia('(pointer: coarse)').matches).toBe(true);
				await render(TextInputPage, { act: () => {}, own: { size } });
				const { left, width } = actionButton().getBoundingClientRect();
				const { top, bottom } = box().getBoundingClientRect();
				for (const y of [top + 2, bottom - 2])
					expect(document.elementFromPoint(left + width / 2, y)).toBe(actionButton());
			}
		);
	});
});

describe('TextInput in a FormControl', () => {
	it('is labelled and described by it', async () => {
		await render(TextInputInFormControl, {
			control: { required: true },
			own: { validationStatus: 'error', leadingVisual: '$' }
		});
		await expect.element(page.getByRole('textbox', { name: 'Name *' })).toBeVisible();
		expect(description()).toEqual(['Too short', 'As on the label', '$']);
		expect(input().getAttribute('aria-required')).toBe('true');
		expect(input().required).toBe(false);
	});

	it('is disabled with it', async () => {
		await render(TextInputInFormControl, {
			control: { disabled: true },
			own: { validationStatus: 'error' }
		});
		expect(input().disabled).toBe(true);
		expect(box().dataset.disabled).toBe('true');
	});

	it('warns of what should be given to it, and of a status it lacks', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(TextInputInFormControl, { own: { id: 'mine', disabled: true, required: true } });
		const said = warn.mock.calls.map(([, message]) => String(message));
		for (const prop of ['id', 'disabled', 'required'])
			expect(said.filter((message) => message.includes(`'${prop}' prop directly`)).length).toBe(1);
		expect(said.filter((message) => message.includes('validationStatus')).length).toBe(1);
		expect(said.length).toBe(4);
	});
});

it("calls the app's handlers", async () => {
	const names = ['onfocus', 'oninput', 'onchange', 'onblur', 'onclick', 'onkeydown'] as const;
	const handlers = Object.fromEntries(names.map((name) => [name, vi.fn()]));
	await render(TextInput, handlers);
	await userEvent.click(input());
	await userEvent.keyboard('a');
	input().blur();
	for (const name of names) expect(handlers[name], name).toHaveBeenCalledTimes(1);
});
