// @primer/react 38.50.0's tests of ToggleSwitch (packages/react/src/ToggleSwitch), and what the port does
// beyond them. The comparison with what Primer draws is in ToggleSwitchPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, tick, unmount } from 'svelte';
import { cdp, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/ToggleSwitch.server.txt?raw';
import { served } from '../../testing/ToggleSwitchMarkup.js';
import ToggleSwitch from './ToggleSwitch.svelte';
import ToggleSwitchCase from './ToggleSwitchCase.test.svelte';
import ToggleSwitchSaved from './ToggleSwitchSaved.test.svelte';
import ToggleSwitchServed from './ToggleSwitchServed.test.svelte';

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
	vi.useRealTimers();
	vi.restoreAllMocks();
	for (const element of added.splice(0)) element.remove();
	for (const element of document.querySelectorAll('live-region')) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

type Own = Record<string, unknown>;
const draw = (own: Own = {}, checked?: boolean) =>
	render(ToggleSwitchCase, { own, ...(checked !== undefined && { checked }) });

const button = (index = 0) => document.querySelectorAll<HTMLElement>('.SwitchButton')[index];
const text = () => document.querySelector<HTMLElement>('.StatusText')!;
const shownText = () => text().querySelector<HTMLElement>('[data-hidden="false"]')!;
const label = (index = 0) =>
	document.querySelectorAll('.InternalVisuallyHidden > *')[index].textContent.trim();
const box = (element: Element) => element.getBoundingClientRect();

/** Presses the switch, or something else of it, and waits for the page to follow. */
const press = (element: HTMLElement = button()) => {
	element.click();
	return tick();
};

function settle() {
	for (const animation of document.getAnimations()) {
		if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
	}
}

describe('ToggleSwitch', () => {
	it('renders a switch that is turned off', async () => {
		const { getByRole } = await draw();
		await expect
			.element(getByRole('button', { name: 'Images' }))
			.toHaveAttribute('aria-pressed', 'false');
	});

	it('renders a switch that is turned on', async () => {
		const { getByRole } = await draw({ defaultChecked: true });
		await expect
			.element(getByRole('button', { name: 'Images' }))
			.toHaveAttribute('aria-pressed', 'true');
	});

	it('uses custom On text', async () => {
		await draw({ buttonLabelOn: 'Engaged', defaultChecked: true });
		expect(shownText().textContent).toBe('Engaged');
	});

	it('uses custom Off text', async () => {
		await draw({ buttonLabelOff: 'Deactivated' });
		expect(shownText().textContent).toBe('Deactivated');
	});

	it.each(['disabled', 'loading'])('renders a switch that is %s', async (state) => {
		const [onchange, onclick] = [vi.fn(), vi.fn()];
		await draw({ [state]: true, onchange, onclick });
		expect(button().ariaDisabled).toBe('true');
		for (const part of [button(), text()]) {
			await press(part);
			expect(button().ariaPressed).toBe('false');
		}
		expect(onchange).not.toHaveBeenCalled();
		expect(onclick).not.toHaveBeenCalled();
		// The keyboard still reaches it.
		button().focus();
		expect(document.activeElement).toBe(button());
	});

	it('renders a switch whose state is loading', async () => {
		const { container } = await draw({ loading: true });
		expect(container.querySelectorAll('[data-component="Spinner"]').length).toBe(1);
		await draw();
		expect(document.querySelectorAll('[data-component="Spinner"]').length).toBe(1);
	});

	it('switches from off to on and back by itself', async () => {
		const { getByRole } = await draw();
		const toggle = getByRole('button');
		await userEvent.click(toggle);
		await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
		expect(shownText().textContent).toBe('On');
		await userEvent.click(toggle);
		await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
		expect(shownText().textContent).toBe('Off');
	});

	it('switches from off to on when clicking on the status label', async () => {
		const onclick = vi.fn((event: MouseEvent) => event.currentTarget);
		const onchange = vi.fn();
		const { getByText } = await draw({ onclick, onchange });
		await userEvent.click(getByText('Off'));
		expect(button().ariaPressed).toBe('true');
		expect(onchange.mock.calls).toEqual([[true]]);
		// It is the button that is clicked, once.
		expect(onclick.mock.calls.length).toBe(1);
		expect(onclick.mock.results[0].value).toBe(button());
	});

	it('is turned on and off with the keyboard', async () => {
		await draw();
		button().focus();
		await userEvent.keyboard('{Enter}');
		expect(button().ariaPressed).toBe('true');
		await userEvent.keyboard(' ');
		expect(button().ariaPressed).toBe('false');
	});

	it('follows a `checked` that the app changes', async () => {
		const onchange = vi.fn();
		const { rerender } = await draw({ checked: false, onchange });
		expect(button().ariaPressed).toBe('false');
		await rerender({ own: { checked: true, onchange } });
		expect(button().ariaPressed).toBe('true');
		await rerender({ own: { checked: false, onchange } });
		expect(button().ariaPressed).toBe('false');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('works with an app that changes `checked` in a handler, as Primer has it', async () => {
		const own = (checked: boolean): Own => ({
			checked,
			onclick: () => void rerender({ own: own(!checked) }),
			onchange
		});
		const onchange = vi.fn();
		const { rerender } = await draw(own(false));
		for (const on of [true, false, true]) {
			await press();
			await expect.poll(() => button().ariaPressed).toBe(String(on));
		}
		expect(onchange.mock.calls).toEqual([[true], [false], [true]]);
	});

	it('hands each change to `bind:checked` before onchange', async () => {
		const page = $state<{ own: Own; checked: boolean }>({ own: {}, checked: true });
		const onchange = vi.fn(() => page.checked);
		page.own = { onchange };
		await render(ToggleSwitchCase, page);
		expect(button().ariaPressed).toBe('true');
		await press();
		expect(page.checked).toBe(false);
		expect(onchange.mock.results).toEqual([{ type: 'return', value: false }]);
		page.checked = true;
		await tick();
		expect(button().ariaPressed).toBe('true');
		expect(onchange).toHaveBeenCalledTimes(1);
	});

	it('calls onchange before onclick', async () => {
		const called: string[] = [];
		await draw({ onchange: () => called.push('onchange'), onclick: () => called.push('onclick') });
		await press();
		expect(called).toEqual(['onchange', 'onclick']);
	});

	it('waits for an app that binds it with functions', async () => {
		let isOn = $state(false);
		const asked = vi.fn();
		await render(ToggleSwitch, {
			'aria-labelledby': 'label',
			get checked() {
				return isOn;
			},
			set checked(next) {
				asked(next);
			}
		});
		await press();
		expect(asked.mock.calls).toEqual([[true]]);
		expect(button().ariaPressed).toBe('false');
		isOn = true;
		await tick();
		expect(button().ariaPressed).toBe('true');
		await press();
		expect(asked.mock.calls).toEqual([[true], [false]]);
	});

	it('keeps what it was turned to as the app draws it again without a `checked`', async () => {
		const { rerender } = await draw({ defaultChecked: true });
		await press();
		await rerender({ own: { defaultChecked: true, title: 'Theirs' } });
		expect(button().ariaPressed).toBe('false');
		await rerender({ own: { checked: true } });
		expect(button().ariaPressed).toBe('true');
	});

	it('counts two clicks before the page is drawn again', async () => {
		const onchange = vi.fn();
		await draw({ onchange });
		button().click();
		button().click();
		await tick();
		expect(onchange.mock.calls).toEqual([[true], [false]]);
		expect(button().ariaPressed).toBe('false');
	});

	it('hands its other attributes to the element around it', async () => {
		await draw({ 'data-testid': 'mine', class: 'mine', id: 'mine' });
		const around = button().parentElement!;
		expect(around.id).toBe('mine');
		expect(around.dataset.testid).toBe('mine');
		expect([...around.classList]).toEqual(expect.arrayContaining(['ToggleSwitch', 'mine']));
	});

	it('supports a `ref` on the inner <button> element', async () => {
		const set = vi.fn();
		await render(ToggleSwitch, {
			'aria-labelledby': 'label',
			get ref() {
				return undefined;
			},
			set ref(element) {
				set(element);
			}
		});
		expect(set.mock.calls).toEqual([[button()]]);
		cleanup();
		expect(set.mock.lastCall).toEqual([null]);
	});

	it("doesn't need the ref to be bound", async () => {
		const { rerender } = await draw({ title: 'Theirs' });
		await rerender({ own: { title: 'Another' } });
		await press(text());
		expect(button().ariaPressed).toBe('true');
	});

	it('is turned on and off as what it is bound to is saved', async () => {
		let saved: (isSaved: boolean) => void = () => {};
		await render(ToggleSwitchSaved, {
			save: () => new Promise<boolean>((resolve) => (saved = resolve))
		});
		const state = () => [button().ariaPressed, button().ariaDisabled];
		for (const isSaved of [false, true]) {
			await press();
			expect(state()).toEqual(['false', 'true']);
			saved(isSaved);
			await expect.poll(state).toEqual([String(isSaved), 'false']);
		}
	});

	it('is the same once the page hydrates', () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const before = [...target.querySelectorAll('button')];
		const pressed = () => before.map((toggle) => toggle.ariaPressed);
		const first = pressed();
		const app = hydrate(ToggleSwitchServed, { target, props: { switches: [...served] } });
		onTestFinished(() => unmount(app));
		flushSync();
		expect([...target.querySelectorAll('button')]).toEqual(before);
		expect(pressed()).toEqual(first);
		expect(first).toEqual(['false', 'true', 'false', 'false', 'false']);
		before[0].click();
		flushSync();
		expect(before[0].ariaPressed).toBe('true');
	});
});

describe('ToggleSwitch, in a form', () => {
	async function inForm(own: Own) {
		const form = add('form');
		const [submitted, reset] = [vi.fn(), vi.fn()];
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			submitted();
		});
		form.addEventListener('reset', reset);
		const field = add('input', form);
		await render(ToggleSwitchCase, { target: add('div', form), props: { own } });
		return { submitted, reset, field };
	}

	it('has button type button', async () => {
		const { submitted, reset } = await inForm({});
		await press();
		expect(button().getAttribute('type')).toBe('button');
		expect(submitted).not.toHaveBeenCalled();
		expect(reset).not.toHaveBeenCalled();
	});

	it.each(['submit', 'reset'])('can %s it, from the words beside it too', async (buttonType) => {
		const called = (await inForm({ buttonType }))[buttonType === 'submit' ? 'submitted' : 'reset'];
		await press();
		expect(called).toHaveBeenCalledTimes(1);
		await press(text());
		expect(called).toHaveBeenCalledTimes(2);
		expect(button().ariaPressed).toBe('false');
	});

	it.each([
		['submit', 'disabled'],
		['submit', 'loading'],
		['reset', 'disabled'],
		['reset', 'loading']
	])("doesn't %s it while it is %s", async (buttonType, state) => {
		const { submitted, reset, field } = await inForm({ buttonType, [state]: true });
		await press();
		await press(text());
		button().focus();
		await userEvent.keyboard('{Enter} ');
		// Enter in a field presses the form's submit button.
		field.focus();
		await userEvent.keyboard('{Enter}');
		expect(reset).not.toHaveBeenCalled();
		expect(submitted).toHaveBeenCalledTimes(buttonType === 'reset' ? 1 : 0);
	});
});

describe('ToggleSwitch, while it is loading', () => {
	beforeEach(() => void vi.useFakeTimers());

	const after = async (milliseconds: number) => {
		await vi.advanceTimersByTimeAsync(milliseconds);
		await tick();
	};

	it('displays a loading label after two seconds', async () => {
		await draw({ loading: true });
		await after(1999);
		expect(label()).toBe('');
		expect(button().hasAttribute('aria-describedby')).toBe(false);
		await after(1);
		expect(label()).toBe('Loading');
		const describing = document.getElementById(button().getAttribute('aria-describedby')!)!;
		expect(describing.textContent.trim()).toBe('Loading');
	});

	it('displays its own loading label after its own delay', async () => {
		await draw({ loading: true, loadingLabel: 'Saving', loadingLabelDelay: 50 });
		await after(49);
		expect(label()).toBe('');
		await after(1);
		expect(label()).toBe('Saving');
	});

	it('has screen readers say its loading label', async () => {
		await draw({ loading: true, loadingLabel: 'Saving', loadingLabelDelay: 50 });
		const said = () =>
			document
				.querySelector('live-region')
				?.shadowRoot!.querySelector('[aria-live="polite"]')!
				.textContent.trim();
		await after(40);
		expect(said() ?? '').toBe('');
		await after(1000);
		expect(said()).toBe('Saving');
	});

	it('has no loading label once it is done', async () => {
		const { rerender } = await draw({ loading: true });
		await after(2000);
		await rerender({ own: { loading: false } });
		expect(button().ariaDisabled).toBe('false');
		// Nor later.
		for (const milliseconds of [0, 5000]) {
			await after(milliseconds);
			expect(label()).toBe('');
			expect(button().hasAttribute('aria-describedby')).toBe(false);
		}
	});

	it('waits for the whole delay each time', async () => {
		const { rerender } = await draw({ loading: true });
		await after(1500);
		await rerender({ own: { loading: false } });
		await after(100);
		await rerender({ own: { loading: true } });
		await after(1999);
		expect(label()).toBe('');
		await after(1);
		expect(label()).toBe('Loading');

		await rerender({ own: { loading: false } });
		await after(100);
		await rerender({ own: { loading: true } });
		expect(label()).toBe('');
		await after(1999);
		expect(label()).toBe('');
		await after(1);
		expect(label()).toBe('Loading');
	});

	it('goes on waiting, and keeps its label, as something else about it changes', async () => {
		const { rerender } = await draw({ loading: true });
		await after(1500);
		await rerender({ own: { loading: true, title: 'Theirs' } });
		await after(500);
		expect(label()).toBe('Loading');
		await rerender({ own: { loading: true, loadingLabelDelay: 5000, loadingLabel: 'Saving' } });
		expect(label()).toBe('Saving');
	});

	it('is described by its own loading label, where there are several', async () => {
		const loading = (loadingLabel: string): Own => ({ loading: true, loadingLabel });
		await render(ToggleSwitchServed, { switches: [loading('First'), loading('Second')] });
		await after(2000);
		expect([label(0), label(1)]).toEqual(['First', 'Second']);
		const describing = [0, 1].map((index) =>
			document.getElementById(button(index).getAttribute('aria-describedby')!)!.textContent.trim()
		);
		expect(describing).toEqual(['First', 'Second']);
	});

	it("is described by the app's text too", async () => {
		const { getByRole } = await draw({ loading: true, 'aria-describedby': 'caption' });
		const described = (words: string) =>
			expect(
				button()
					.getAttribute('aria-describedby')!
					.split(' ')
					.map((id) => document.getElementById(id)!.textContent.trim())
					.filter(Boolean)
					.join(' ')
			).toBe(words);
		described('In each message');
		await after(2000);
		described('Loading In each message');
		expect(getByRole('button').elements().length).toBe(1);
	});

	it('stops waiting when it is taken away', async () => {
		const { unmount } = await draw({ loading: true });
		await unmount();
		expect(vi.getTimerCount()).toBe(0);
	});
});

describe('ToggleSwitch, in its place', () => {
	/** How far the left edge of each part is from that of the switch, and its width. */
	function places() {
		settle();
		const toggle = box(button());
		const [line, circle] = [...button().querySelectorAll('svg')].map(box);
		const knob = box(button().querySelector('.ToggleKnob')!);
		const from = (rect: DOMRect) =>
			Math.round((rect.left + rect.width / 2 - toggle.left) * 10) / 10;
		return { knob: from(knob), line: from(line), circle: from(circle) };
	}

	it.each([
		['medium', { knob: 17.5, circle: 47.5 }, { knob: 46.5, line: 16.5 }],
		['small', { knob: 13.5, circle: 35.5 }, { knob: 34.5, line: 12.5 }]
	])('has its knob at one end and an icon at the other: %s', async (size, off, on) => {
		await draw({ size });
		expect(places()).toMatchObject(off);
		await press();
		expect(places()).toMatchObject(on);
	});

	it.each(['medium', 'small'])('goes the other way in right-to-left text: %s', async (size) => {
		const { rerender } = await draw({ size });
		const drawn = [places()];
		await press();
		drawn.push(places());
		document.documentElement.dir = 'rtl';
		const mirrored = drawn.map((each) =>
			Object.fromEntries(
				Object.entries(each).map(([part, place]) => [part, box(button()).width - place])
			)
		);
		expect(places()).toEqual(mirrored[1]);
		await press();
		expect(places()).toEqual(mirrored[0]);
		await rerender({ own: { size } });
	});

	it('hides the icon that is for the other state', async () => {
		await draw();
		const isInside = (icon: Element) => {
			const [inner, outer] = [box(icon), box(button())];
			return inner.left >= outer.left && inner.right <= outer.right;
		};
		for (const dir of ['ltr', 'rtl']) {
			document.documentElement.dir = dir;
			for (const isOn of [button().ariaPressed === 'true', button().ariaPressed !== 'true']) {
				settle();
				const [line, circle] = [...button().querySelectorAll('svg')].map(isInside);
				expect([line, circle], `${dir} ${isOn}`).toEqual([isOn, !isOn]);
				await press();
			}
			await press();
		}
	});

	it('slides, unless there is to be less motion', async () => {
		await draw();
		// So that the browser has styles to go from.
		box(button());
		button().click();
		flushSync();
		const moving = new Set(
			document
				.getAnimations()
				.map((animation) => (animation.effect as KeyframeEffect).target as HTMLElement)
		);
		const parts = [...button().querySelectorAll<HTMLElement>('.IconContainer, .ToggleKnob')];
		expect(parts.length).toBe(3);
		expect(moving).toEqual(new Set([button(), ...parts]));
		for (const part of parts)
			expect(getComputedStyle(part).transitionProperty).toBe('inset-inline-start');
	});

	it.runIf(server.browser === 'chromium')("doesn't slide with less motion", async () => {
		const session = cdp();
		await session.send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
		});
		onTestFinished(
			async () => void (await session.send('Emulation.setEmulatedMedia', { features: [] }))
		);
		await draw();
		box(button());
		button().click();
		flushSync();
		expect(document.getAnimations()).toEqual([]);
	});

	/** The space between the switch and the words beside it. */
	function gap() {
		const range = document.createRange();
		range.selectNodeContents(shownText());
		const [words, toggle] = [range.getBoundingClientRect(), box(button())];
		return Math.round(Math.max(words.left - toggle.right, toggle.left - words.right));
	}

	it.each([
		['ltr', 'start'],
		['ltr', 'end'],
		['rtl', 'start'],
		['rtl', 'end']
	])('has the words next to it: %s, %s', async (dir, statusLabelPosition) => {
		document.documentElement.dir = dir;
		await draw({
			statusLabelPosition,
			buttonLabelOn: 'Shown to everyone',
			buttonLabelOff: 'Hidden'
		});
		expect(gap()).toBe(8);
		await press();
		expect(gap()).toBe(8);
		const isAfter = box(text()).left > box(button()).left;
		expect(isAfter).toBe((statusLabelPosition === 'end') === (dir === 'ltr'));
	});

	it.each(['ltr', 'rtl'])('has its spinner apart from the words: %s', async (dir) => {
		document.documentElement.dir = dir;
		await draw({ loading: true, statusLabelPosition: 'end' });
		const [spinner, words] = [box(document.querySelector('.LoadingSpinner')!), box(text())];
		// The words have 8 pixels on each side, and the spinner 8 on the side of the words.
		expect(Math.round(Math.max(spinner.left - words.right, words.left - spinner.right))).toBe(16);
	});

	it.each([
		['medium', 64],
		['small', 48]
	])('keeps its width where there is little room: %s', async (size, width) => {
		const words = { buttonLabelOn: 'Shown to everyone', buttonLabelOff: 'Not shown to anyone' };
		const { container } = await draw({ size, ...words });
		container.style.width = '130px';
		// On two lines, as there is no room for one.
		expect(box(shownText()).height).toBeGreaterThan(25);
		expect(box(button()).width).toBe(width);
	});

	it("doesn't make what it is in scroll with the words that are hidden", async () => {
		const { container } = await draw();
		Object.assign(container.style, { overflow: 'auto', lineHeight: '1.5' });
		for (const pressed of ['false', 'true']) {
			expect(button().ariaPressed).toBe(pressed);
			expect(container.scrollHeight).toBe(container.clientHeight);
			await press();
		}
	});

	it('has the words on the line of the text around it, on or off', async () => {
		await draw();
		const places = [];
		for (let count = 0; count < 2; count++) {
			const [words, name] = [shownText(), document.getElementById('label')!].map(box);
			places.push(Math.round((words.top - name.top) * 10) / 10);
			await press();
		}
		expect(places[0]).toBe(places[1]);
	});

	it.runIf(server.browser === 'chromium')('can be touched up to 44 pixels of height', async () => {
		const session = cdp();
		await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
		onTestFinished(
			async () =>
				void (await session.send('Emulation.setTouchEmulationEnabled', { enabled: false }))
		);
		const { container } = await draw({ size: 'small' });
		container.style.padding = '40px';
		const { left, top, bottom, width } = box(button());
		const at = (y: number) => document.elementFromPoint(left + width / 2, y);
		expect([at(top - 9), at(bottom + 9)]).toEqual([button(), button()]);
		expect([at(top - 12), at(bottom + 12)]).not.toContain(button());
	});

	it.runIf(server.browser === 'chromium')(
		'can be told from a disabled one in forced colors',
		async () => {
			const session = cdp();
			await session.send('Emulation.setEmulatedMedia', {
				features: [{ name: 'forced-colors', value: 'active' }]
			});
			onTestFinished(
				async () => void (await session.send('Emulation.setEmulatedMedia', { features: [] }))
			);
			const borders = () => {
				settle();
				return [button(), button().querySelector('.ToggleKnob')!].map(
					(part) => getComputedStyle(part).borderTopColor
				);
			};
			const { rerender } = await draw();
			const enabled = borders();
			await rerender({ own: { disabled: true } });
			const gray = add('span');
			gray.style.color = 'GrayText';
			const { color } = getComputedStyle(gray);
			expect(borders()).toEqual([color, color]);
			expect(enabled).not.toContain(color);
		}
	);
});
