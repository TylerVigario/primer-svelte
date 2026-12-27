// @primer/react 38.50.0's own tests (packages/react/src/TooltipV2/__tests__/Tooltip.test.tsx), without
// those of components that aren't ported, and tests of how it is drawn, beside Primer's own markup and
// stylesheet, and of what the port does otherwise.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, mount, tick, unmount as unmountApp, type Component } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import hintStyles from '../../testing/KeybindingHintPrimer.css?raw';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	staysClosed,
	tooltips
} from '../../testing/TooltipMarkup.js';
import primerStyles from '../../testing/TooltipPrimer.css?raw';
import serverMarkup from '../../testing/Tooltip.server.txt?raw';
import serverParts from '../../testing/TooltipParts.server.txt?raw';
import TooltipCases from './TooltipCases.test.svelte';
import TooltipPage from './TooltipPage.test.svelte';
import TooltipParts from './TooltipParts.test.svelte';
import type { TooltipDirection, TooltipOpenChange } from './types.js';

const popup = () => document.querySelector<HTMLElement>('[popover]')!;
const trigger = () =>
	document.querySelector<HTMLElement>('[aria-describedby], [aria-labelledby], button')!;
const isOpen = (element = popup()) => element.matches(':popover-open');

const directions: TooltipDirection[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	await page.viewport(1280, 720);
});

// Elements a test puts on the page by itself, which go with it.
const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name) {
	const element = document.body.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

afterEach(() => {
	for (const element of added.splice(0)) element.remove();
	for (const name of ['data-color-mode', 'data-light-theme', 'dir'])
		document.documentElement.removeAttribute(name);
	document.body.removeAttribute('style');
	scrollTo(0, 0);
	vi.useRealTimers();
});

// Focus an element has from the keyboard, which browsers go by the last key or click for. WebKit takes
// no notice of a modifier such as Shift.
async function focus(element = trigger()) {
	await userEvent.keyboard('{F8}');
	element.focus();
	await tick();
}

// Waits for what a ResizeObserver tells once it begins, and for what follows a scroll.
async function frames() {
	for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
}

const fire = (element: Element, type: string, init: MouseEventInit = {}) => {
	element.dispatchEvent(new MouseEvent(type, { bubbles: type === 'mouseover', ...init }));
	flushSync();
};

// Presses Escape. Returns whether something took it.
function press() {
	const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true });
	document.body.dispatchEvent(event);
	flushSync();
	return event.defaultPrevented;
}

function advance(milliseconds: number) {
	vi.advanceTimersByTime(milliseconds);
	flushSync();
}

describe('Tooltip', () => {
	it.each(Object.entries(tooltips))("draws Primer's markup: %s", async (shape, drawn) => {
		const { container } = await render(TooltipCases, { drawn });
		await tick();
		expect(withAttributesInOrder(asDrawn(container.innerHTML))).toBe(
			withAttributesInOrder(asPorted(primerMarkup[shape]))
		);
		await focus();
		expect(isOpen()).toBe(!staysClosed.includes(shape));
		const says = isOpen() && shape.startsWith('parts') ? '' : undefined;
		expect([trigger(), popup()].map((part) => part.dataset.open)).toEqual([says, says]);
	});

	it.each([
		['the text', {}, 'More'],
		['the shortcut as well', { keybindingHint: 'Control+K' }, 'More (control k)'],
		[
			'each shortcut',
			{ keybindingHint: ['Control+K', 'Control+Shift+K'] },
			'More (control k or control shift k)'
		],
		['an aria-label in its place', { keybindingHint: 'K', 'aria-label': 'Its own' }, 'Its own'],
		['only the shortcut of a blank text', { text: ' ', keybindingHint: 'K' }, '(k)']
	])('names its trigger with %s', async (_, props, name) => {
		await render(TooltipPage, { type: 'label', ...props });
		await expect.element(page.getByRole('button', { name, exact: true })).toBeInTheDocument();
	});

	it('describes its trigger beside its own description', async () => {
		await render(TooltipPage, { note: 'external' });
		expect(trigger().getAttribute('aria-describedby')).toBe(`external ${popup().id}`);
		await expect.element(page.getByRole('button')).toHaveAccessibleDescription('More');
	});

	it("keeps its trigger's own description when it has no text", async () => {
		await render(TooltipPage, { text: '', own: { 'aria-describedby': 'external' } });
		expect(trigger().getAttribute('aria-describedby')).toBe('external');
	});

	it.each([' ', '\t\n', '\u00a0'])('treats whitespace-only text as empty: %j', async (text) => {
		await render(TooltipPage, { text });
		await focus();
		expect(document.activeElement).toBe(trigger());
		expect(trigger().hasAttribute('aria-describedby')).toBe(false);
		expect(isOpen()).toBe(false);
	});

	it('closes when its text becomes empty, and is the same element with the same trigger', async () => {
		const { rerender } = await render(TooltipPage, { type: 'label' });
		const [button, tooltip] = [trigger(), popup()];
		await focus();
		expect(isOpen()).toBe(true);
		for (const text of ['', 'Back', ' ']) {
			await rerender({ text });
			expect(isOpen()).toBe(false);
			expect(button.hasAttribute('aria-labelledby')).toBe(text === 'Back');
		}
		expect([trigger(), popup(), document.activeElement]).toEqual([button, tooltip, button]);
	});

	it('opens from a pending hover when the text returns before the delay elapses', async () => {
		const { rerender } = await render(TooltipPage);
		vi.useFakeTimers();
		fire(trigger(), 'mouseover');
		await rerender({ text: '' });
		await rerender({ text: 'Back again' });
		advance(100);
		expect(isOpen()).toBe(true);
		expect(popup().textContent).toBe('Back again');
	});

	it.each(['', ' \t'])(
		'stays closed after a hover when the text is empty by then: %j',
		async (text) => {
			const { rerender } = await render(TooltipPage);
			vi.useFakeTimers();
			fire(trigger(), 'mouseover');
			await rerender({ text });
			advance(100);
			expect(isOpen()).toBe(false);
		}
	);

	it('stays closed after a hover once it is off the page', async () => {
		const { container } = await render(TooltipPage);
		const tooltip = popup();
		vi.useFakeTimers();
		fire(trigger(), 'mouseover');
		container.remove();
		advance(100);
		expect(isOpen(tooltip)).toBe(false);
	});

	it.each([
		['short', 50],
		['medium', 400],
		['long', 1200]
	] as const)('opens %s after a hover begins, and closes as it ends', async (delay, time) => {
		await render(TooltipPage, { delay });
		vi.useFakeTimers();
		fire(trigger().querySelector('i')!, 'mouseover');
		advance(time - 1);
		// Another part of the trigger doesn't start the wait again.
		fire(trigger(), 'mouseover');
		expect(isOpen()).toBe(false);
		advance(1);
		expect(isOpen()).toBe(true);
		fire(trigger(), 'mouseleave');
		expect(isOpen()).toBe(false);
		advance(2000);
		expect(isOpen()).toBe(false);
	});

	it.each<[string, (unmount: () => Promise<void>) => unknown]>([
		['the pointer leaves', () => fire(trigger(), 'mouseleave')],
		['Escape is pressed', () => press()],
		['the focus leaves', () => trigger().dispatchEvent(new FocusEvent('focusout'))],
		['it is taken off the page', (unmount) => unmount()]
	])('waits no longer to open once %s', async (_, end) => {
		const { unmount } = await render(TooltipPage);
		vi.useFakeTimers();
		fire(trigger(), 'mouseover');
		expect(vi.getTimerCount()).toBe(1);
		await end(unmount);
		expect(vi.getTimerCount()).toBe(0);
	});

	it('waits no longer to close after a tap once it is taken off the page', async () => {
		const { unmount } = await render(TooltipPage);
		vi.useFakeTimers();
		trigger().dispatchEvent(new Event('touchend', { bubbles: true }));
		expect(vi.getTimerCount()).toBe(1);
		await unmount();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('opens under the pointer, and closes on a click', async () => {
		await render(TooltipPage, { style: 'padding: 100px' });
		await userEvent.hover(page.getByRole('button'));
		await expect.poll(() => isOpen()).toBe(true);
		await userEvent.click(page.getByRole('button'));
		expect(isOpen()).toBe(false);
	});

	it('opens with the focus of the keyboard, and not of the pointer', async () => {
		await render(TooltipPage, { delay: 'long' });
		const matches = vi.spyOn(trigger(), 'matches').mockReturnValue(false);
		trigger().focus();
		flushSync();
		expect(matches).toHaveBeenCalledWith(':focus-visible');
		expect(isOpen()).toBe(false);
		trigger().blur();
		matches.mockRestore();
		await focus();
		expect(isOpen()).toBe(true);
		trigger().blur();
		flushSync();
		expect(isOpen()).toBe(false);
	});

	it('closes with Escape, which nothing else then hears', async () => {
		await render(TooltipPage);
		await focus();
		const heard = vi.fn();
		document.addEventListener('keydown', heard);
		expect(press()).toBe(true);
		expect(isOpen()).toBe(false);
		expect(document.activeElement).toBe(trigger());
		// The next is for others.
		expect(press()).toBe(false);
		expect(heard).toHaveBeenCalledTimes(1);
		document.removeEventListener('keydown', heard);
	});

	it('closes after a tap', async () => {
		await render(TooltipPage);
		vi.useFakeTimers();
		trigger().dispatchEvent(new Event('touchend', { bubbles: true }));
		fire(trigger(), 'mouseover');
		advance(100);
		expect(isOpen()).toBe(false);
	});

	it('stays open as the focus goes from one of its buttons to another', async () => {
		await render(TooltipPage, { shown: 'group' });
		const [one, two] = document.querySelectorAll('button');
		await focus(one);
		await focus(two);
		expect(isOpen()).toBe(true);
	});

	it('is not opened while _privateDisableTooltip is true, and closed by it', async () => {
		const { rerender } = await render(TooltipPage);
		await focus();
		await rerender({ _privateDisableTooltip: true });
		expect(isOpen()).toBe(false);
		await rerender({ _privateDisableTooltip: false });
		expect(isOpen()).toBe(false);
		expect(trigger().getAttribute('aria-describedby')).toBe(popup().id);
	});

	it('takes the element drawn as its trigger, whatever it is, and gives it as its ref', async () => {
		const told = vi.fn();
		const { rerender } = await render(TooltipPage, { told });
		expect(told).toHaveBeenLastCalledWith(trigger());
		await focus();
		expect(isOpen()).toBe(true);
		await rerender({ shown: 'link' });
		const link = document.querySelector('a')!;
		expect(told).toHaveBeenLastCalledWith(link);
		await focus(link);
		expect(isOpen()).toBe(true);
		await rerender({ shown: 'none' });
		expect(told).toHaveBeenLastCalledWith(null);
		expect(isOpen()).toBe(false);
	});

	it('runs the handlers its trigger and its popup have of their own', async () => {
		const [onfocus, onmouseleave, onmouseenter] = [vi.fn(), vi.fn(), vi.fn()];
		await render(TooltipPage, { own: { onfocus, onmouseleave }, onmouseenter });
		await focus();
		expect(isOpen()).toBe(true);
		fire(popup(), 'mouseenter');
		fire(trigger(), 'mouseleave');
		for (const handler of [onfocus, onmouseleave, onmouseenter])
			expect(handler).toHaveBeenCalledTimes(1);
	});
});

describe('Tooltip, in development', () => {
	const error =
		'The `Tooltip` component expects a single element that contains interactive content. Consider using a `<button>` or equivalent interactive element instead.';

	it.each([
		['a disabled button', { own: { disabled: true } }],
		['a span', { shown: 'span' as const }],
		[
			'a button further inside than Primer looks',
			{ shown: 'span' as const, inside: '<i><b><button>Go</button></b></i>' }
		]
	])('throws for %s', async (_, props) => {
		const target = add('div');
		await expect(render(TooltipPage, { target, props })).rejects.toThrow(error);
	});

	it.each([
		['a button with a name of its own', { own: { 'aria-label': 'Go' } }],
		['what holds a button', { shown: 'span' as const, inside: '<button>Go</button>' }],
		[
			'what holds a button in something else',
			{ shown: 'span' as const, inside: '<i><button>Go</button></i>' }
		],
		[
			'an element that is a button by its role',
			{ shown: 'span' as const, over: { role: 'button' } }
		]
	])('takes %s', async (_, props) => {
		await render(TooltipPage, props);
		expect(trigger().getAttribute('aria-describedby')).toBe(popup().id);
	});

	it.each([
		[
			'an aria-label it names itself',
			TooltipPage,
			{ type: 'label', own: { 'aria-label': 'Go' } },
			'The label type `Tooltip` is going to be used here to label the trigger element. Please remove the aria-label from the trigger element.'
		],
		[
			'an aria-label on what it holds',
			TooltipPage,
			{ type: 'label', shown: 'span', inside: '<button aria-label="Go">Go</button>' },
			'The label type `Tooltip` is going to be used here to label the trigger element. Please remove the aria-label from the trigger element.'
		],
		[
			'a description in place of its own',
			TooltipPage,
			{ over: { 'aria-describedby': 'other' } },
			"The `Tooltip` component's trigger has another aria-describedby than the one it is given. Name both: aria-describedby=\"its-own {trigger['aria-describedby']}\"."
		],
		[
			'a link in it',
			TooltipParts,
			{ markup: '<a href="#there">docs</a>' },
			'Tooltip.Popup must not contain interactive elements. Use Popover or AnchoredOverlay instead.'
		]
	])('warns of %s', async (_, component, props, message) => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(component, props as object);
		await tick();
		expect(warn.mock.calls).toEqual([['Warning:', message]]);
		warn.mockRestore();
	});
});

const byReason = ({ open, reason, ...change }: TooltipOpenChange) => ({
	open,
	reason,
	hasCancel: 'cancel' in change
});

describe('Tooltip parts', () => {
	it('open and close as one, and say so', async () => {
		const onOpenChange = vi.fn<(change: TooltipOpenChange) => void>();
		await render(TooltipParts, { root: { onOpenChange }, popup: { direction: 'e' } });
		const next = () => byReason(onOpenChange.mock.lastCall![0]);
		await focus();
		expect(isOpen()).toBe(true);
		expect([trigger(), popup()].map((part) => part.dataset.open)).toEqual(['', '']);
		expect(popup().dataset.direction).toBe('e');
		expect(next()).toEqual({ open: true, reason: 'trigger-focus', hasCancel: true });
		await userEvent.keyboard('{Escape}');
		expect([trigger(), popup()].map((part) => part.dataset.open)).toEqual([undefined, undefined]);
		expect(isOpen()).toBe(false);
		expect(next()).toEqual({ open: false, reason: 'escape', hasCancel: true });
		vi.useFakeTimers();
		fire(trigger(), 'mouseover');
		advance(50);
		expect(next()).toEqual({ open: true, reason: 'trigger-hover', hasCancel: true });
		// To the popup and back.
		fire(trigger(), 'mouseleave', { relatedTarget: popup() });
		fire(popup(), 'mouseenter');
		fire(popup(), 'mouseleave', { relatedTarget: trigger() });
		expect(isOpen()).toBe(true);
		expect(onOpenChange).toHaveBeenCalledTimes(3);
		fire(popup(), 'mouseleave');
		expect(next()).toEqual({ open: false, reason: 'popup-hover', hasCancel: true });
		expect(isOpen()).toBe(false);
		fire(popup(), 'mouseenter');
		expect(next()).toEqual({ open: true, reason: 'popup-hover', hasCancel: true });
		trigger().dispatchEvent(new Event('touchend', { bubbles: true }));
		advance(10);
		expect(next()).toEqual({ open: false, reason: 'touch-end', hasCancel: true });
	});

	it('are closed by a click elsewhere, which can not be canceled', async () => {
		const onOpenChange = vi.fn<(change: TooltipOpenChange) => void>();
		const states: string[] = [];
		await render(TooltipParts, {
			root: { onOpenChange, defaultOpen: true },
			popup: { ontoggle: (event: ToggleEvent) => states.push(event.newState) }
		});
		expect(isOpen()).toBe(true);
		await expect.poll(() => states).toEqual(['open']);
		await userEvent.click(document.body, { position: { x: 600, y: 400 } });
		expect(isOpen()).toBe(false);
		expect(onOpenChange.mock.calls.map(([change]) => byReason(change))).toEqual([
			{ open: false, reason: 'light-dismiss', hasCancel: false }
		]);
		expect(popup().dataset.open).toBeUndefined();
		await expect.poll(() => states).toEqual(['open', 'closed']);
		await focus();
		expect(isOpen()).toBe(true);
		trigger().blur();
		await tick();
		expect(isOpen()).toBe(false);
	});

	it('are closed once their trigger is gone', async () => {
		const { rerender } = await render(TooltipParts, { root: { defaultOpen: true } });
		expect(isOpen()).toBe(true);
		await rerender({ hasTrigger: false });
		expect(isOpen()).toBe(false);
	});

	it('go with a new trigger while the one before it fades', async () => {
		const { rerender } = await render(TooltipParts, { fading: true });
		const old = trigger();
		await rerender({ rendered: true });
		const button = document.getElementById('rendered')!;
		expect(old.isConnected).toBe(true);
		await expect
			.poll(() => {
				for (const animation of old.getAnimations()) animation.finish();
				return old.isConnected;
			})
			.toBe(false);
		await focus(button);
		expect(isOpen()).toBe(true);
	});

	it('do not open while there is nothing to show, or off the page', async () => {
		const onOpenChange = vi.fn();
		const { unmount } = await render(TooltipParts, { root: { onOpenChange }, markup: '' });
		await focus();
		popup().showPopover();
		await unmount();
		const target = document.createElement('div');
		const app = mount(TooltipParts, { target, props: { root: { onOpenChange } } });
		await tick();
		vi.useFakeTimers();
		fire(target.querySelector('button')!, 'mouseover');
		advance(50);
		expect(onOpenChange).not.toHaveBeenCalled();
		await unmountApp(app);
	});

	it('are not shown off the page, though they are open', async () => {
		const target = document.createElement('div');
		const app = mount(TooltipParts, { target, props: { root: { defaultOpen: true } } });
		await tick();
		const shown = target.querySelector<HTMLElement>('[popover]')!;
		expect(shown.dataset.open).toBe('');
		expect(isOpen(shown)).toBe(false);
		await unmountApp(app);
	});

	it('are not closed by what the app does with an empty popup', async () => {
		const set = vi.fn();
		await render(TooltipParts, { bound: { get: () => true, set }, markup: '' });
		popup().showPopover();
		expect(set).not.toHaveBeenCalled();
	});

	it('ask again to open on another hover, once one is canceled', async () => {
		const onOpenChange = vi.fn((change: TooltipOpenChange) => change.cancel?.());
		await render(TooltipParts, { root: { onOpenChange } });
		vi.useFakeTimers();
		for (const times of [1, 2]) {
			fire(trigger(), 'mouseover');
			advance(50);
			expect(onOpenChange).toHaveBeenCalledTimes(times);
		}
	});

	it('wait for nothing on a hover while they are open', async () => {
		await render(TooltipParts, { root: { defaultOpen: true } });
		vi.useFakeTimers();
		fire(trigger(), 'mouseover');
		expect(vi.getTimerCount()).toBe(0);
	});

	it('stay as they are when the change is canceled', async () => {
		const onOpenChange = vi.fn((change: TooltipOpenChange) => change.cancel?.());
		const { rerender } = await render(TooltipParts, { root: { onOpenChange } });
		await focus();
		expect(isOpen()).toBe(false);
		trigger().blur();
		await rerender({ root: { onOpenChange, defaultOpen: true, open: true } });
		expect(isOpen()).toBe(true);
		await userEvent.keyboard('{Escape}');
		expect(isOpen()).toBe(true);
		await rerender({ root: { onOpenChange, open: false } });
		expect(isOpen()).toBe(false);
	});

	it('are closed by disabled, and not opened while it is', async () => {
		const onOpenChange = vi.fn<(change: TooltipOpenChange) => void>();
		const { rerender } = await render(TooltipParts, { root: { onOpenChange } });
		await focus();
		await rerender({ root: { onOpenChange, disabled: true } });
		expect(isOpen()).toBe(false);
		expect(byReason(onOpenChange.mock.lastCall![0])).toEqual({
			open: false,
			reason: 'disabled',
			hasCancel: false
		});
		trigger().blur();
		await focus();
		expect(onOpenChange).toHaveBeenCalledTimes(2);
		expect(isOpen()).toBe(false);
	});

	it('are open as their binding says, which hears of each change', async () => {
		let open = $state<boolean>();
		const set = vi.fn((next: boolean | undefined) => (open = next));
		await render(TooltipParts, { bound: { get: () => open, set } });
		await focus();
		expect([open, isOpen()]).toEqual([true, true]);
		trigger().blur();
		await tick();
		expect([open, isOpen()]).toEqual([false, false]);
		open = true;
		flushSync();
		expect(isOpen()).toBe(true);
		expect(set).toHaveBeenCalledTimes(2);
	});

	it('are open as a binding that refuses a change says', async () => {
		const bound = { get: () => true, set: () => {} };
		const { rerender } = await render(TooltipParts, { bound });
		expect(isOpen()).toBe(true);
		await userEvent.keyboard('{Escape}');
		expect(isOpen()).toBe(true);
		await rerender({ root: { disabled: true } });
		expect(isOpen()).toBe(false);
		await rerender({ root: { disabled: false } });
		expect(isOpen()).toBe(true);
	});

	it('keep what the user did when the app draws them again', async () => {
		const { rerender } = await render(TooltipParts, { root: { delay: 'short' } });
		await focus();
		await rerender({ root: { delay: 'long' } });
		expect(isOpen()).toBe(true);
	});

	it('follow what the popup shows', async () => {
		const popupProps = { id: 'detail' };
		const { rerender } = await render(TooltipParts, { popup: popupProps, markup: 'Extra info' });
		await focus();
		expect(isOpen()).toBe(true);
		const described = () => trigger().getAttribute('aria-describedby');
		await rerender({ markup: '<span> \t </span>' });
		await expect.poll(described).toBeNull();
		expect(isOpen()).toBe(false);
		expect(document.activeElement).toBe(trigger());
		await rerender({ markup: '<span></span>' });
		popup().querySelector('span')!.textContent = 'Loaded later';
		await expect.poll(described).toBe('detail');
		expect(isOpen()).toBe(false);
		popup().querySelector('span')!.firstChild!.nodeValue = ' ';
		await expect.poll(described).toBeNull();
		await rerender({ markup: '<img src="data:," alt="" />' });
		await tick();
		expect(described()).toBeNull();
		popup().querySelector('img')!.alt = 'A picture';
		await expect.poll(described).toBe('detail');
		await rerender({ markup: '<svg></svg>' });
		await tick();
		expect(described()).toBe('detail');
		await rerender({ markup: '' });
		await expect.poll(described).toBeNull();
		await rerender({ popup: { ...popupProps, keybindingHint: 'Control+S' } });
		expect(described()).toBe('detail');
		await rerender({ hasPopup: false });
		expect(described()).toBeNull();
	});

	it('are drawn as elements of the app, by their names', async () => {
		await render(TooltipCases, { drawn: tooltips.partsAs });
		const link = document.querySelector('a')!;
		await focus(link);
		expect(popup().tagName).toBe('DIV');
		expect(isOpen()).toBe(true);
		expect(link.hasAttribute('type')).toBe(false);
	});

	it('hand a trigger the app draws what it needs', async () => {
		const own = { class: 'mine', title: 'Mine' };
		await render(TooltipParts, { rendered: true, trigger: own });
		const button = document.getElementById('rendered')!;
		await expect.element(button).toHaveTextContent('Go, rendered');
		expect(button.className).toBe('TooltipTrigger mine');
		expect(button.title).toBe('Mine');
		expect(button.dataset.component).toBe('Tooltip.Trigger');
		expect(button.getAttribute('aria-describedby')).toBe(popup().id);
		expect(getComputedStyle(button).touchAction).toBe('manipulation');
		expect([button.dataset.state, button.dataset.open]).toEqual(['closed', undefined]);
		await focus(button);
		expect([button.dataset.state, button.dataset.open]).toEqual(['open', '']);
		expect(isOpen()).toBe(true);
	});

	it('are one tooltip at a time', async () => {
		const first = await render(TooltipParts, { root: { defaultOpen: true } });
		const [one] = document.querySelectorAll<HTMLElement>('[popover]');
		expect(isOpen(one)).toBe(true);
		await render(TooltipParts, { root: { defaultOpen: true } });
		const [, two] = document.querySelectorAll<HTMLElement>('[popover]');
		expect([isOpen(one), isOpen(two)]).toEqual([false, true]);
		expect(one.dataset.open).toBeUndefined();
		await first.unmount();
	});
});

// How far the popup is from where its direction has it, beside its trigger, in whole pixels.
function off(direction = popup().dataset.direction!) {
	const [button, box] = [trigger(), popup()].map((element) => element.getBoundingClientRect());
	const middle = ({ left, width }: DOMRect) => left + width / 2;
	const centre = ({ top, height }: DOMRect) => top + height / 2;
	const across = {
		n: middle(box) - middle(button),
		ne: box.left - button.left,
		e: box.left - button.right - 4,
		se: box.left - button.left,
		s: middle(box) - middle(button),
		sw: box.right - button.right,
		w: button.left - box.right - 4,
		nw: box.right - button.right
	}[direction]!;
	const down = /n/.test(direction)
		? button.top - box.bottom - 4
		: /s/.test(direction)
			? box.top - button.bottom - 4
			: centre(box) - centre(button);
	return [across, down].map((distance) => Math.round(distance) + 0);
}

const inTheMiddle = 'padding: 200px 400px';

describe("Tooltip's place", () => {
	it.each(directions)('is %s of its trigger, in either direction of text', async (direction) => {
		await render(TooltipPage, { style: inTheMiddle, direction });
		for (const dir of ['ltr', 'rtl']) {
			document.documentElement.dir = dir;
			await focus();
			expect(isOpen()).toBe(true);
			expect(popup().dataset.direction).toBe(direction);
			expect(off(), dir).toEqual([0, 0]);
			trigger().blur();
			await tick();
		}
	});

	it.each(directions)('is reached by the pointer without a gap: %s', async (direction) => {
		await render(TooltipPage, { style: inTheMiddle, direction });
		for (const dir of ['ltr', 'rtl']) {
			document.documentElement.dir = dir;
			await focus();
			const [from, to] = [trigger(), popup()].map((element) => element.getBoundingClientRect());
			const [across, down] = [
				{ n: 0, ne: 0, e: from.right, se: 0, s: 0, sw: 0, w: to.right, nw: 0 }[direction],
				{
					n: to.bottom,
					ne: to.bottom,
					e: 0,
					se: from.bottom,
					s: from.bottom,
					sw: from.bottom,
					w: 0,
					nw: to.bottom
				}[direction]
			];
			const x = across || (Math.max(from.left, to.left) + Math.min(from.right, to.right)) / 2;
			const y = down || (Math.max(from.top, to.top) + Math.min(from.bottom, to.bottom)) / 2;
			for (const step of [1, 2, 3]) {
				const [left, top] = [x + (across ? step : 0), y + (down ? step : 0)];
				expect(document.elementFromPoint(left, top), `${dir} ${step}`).toBe(popup());
			}
			trigger().blur();
			await tick();
		}
	});

	it('is on another side where its own has no room', async () => {
		await render(TooltipPage, {
			direction: 'w',
			style: 'padding-top: 100px'
		});
		await focus();
		expect(popup().dataset.direction).toBe('e');
		expect(off()).toEqual([0, 0]);
	});

	it('is beside a trigger with no room above or below it, and says so', async () => {
		const own = { style: 'height: 700px; width: 200px' };
		const { rerender } = await render(TooltipPage, { own, direction: 'se' });
		await focus();
		for (const [direction, style, side] of [
			['se', '', 'e'],
			['nw', '', 'e'],
			['ne', 'padding-left: 1080px', 'w']
		] as const) {
			await rerender({ direction, style });
			expect(popup().dataset.direction).toBe(side);
			expect(off()[0]).toBe(0);
		}
	});

	it.each([
		['with a margin', 'margin: 8px 24px', 0],
		['with the margin of the first thing in it', 'margin: 0', 40],
		['with a border', 'margin: 0; border: 10px solid', 0],
		['in the middle of the page', 'margin: 0 auto; max-width: 800px', 0]
	])('is right in a body %s', async (_, style, margin) => {
		document.body.setAttribute('style', style);
		const { container } = await render(TooltipPage, { style: 'padding: 100px 200px' });
		container.style.marginTop = `${margin}px`;
		await focus();
		expect(off()).toEqual([0, 0]);
		container.style.marginTop = '';
	});

	it('is in the part of the page that is seen', async () => {
		const { rerender } = await render(TooltipPage, {
			before: 900,
			after: 2000,
			style: 'padding-left: 200px'
		});
		scrollTo(0, 900 - 720 + trigger().offsetHeight + 5);
		await focus();
		expect(trigger().getBoundingClientRect().bottom).toBeCloseTo(715, 0);
		expect(popup().dataset.direction).toBe('n');
		expect(off()).toEqual([0, 0]);
		await rerender({ direction: 'n' });
		scrollTo(0, 895);
		await expect.poll(() => popup().dataset.direction).toBe('s');
		expect(off()).toEqual([0, 0]);
	});

	it('goes out of view with its trigger', async () => {
		await render(TooltipPage, {
			before: 900,
			after: 2000,
			style: 'padding-left: 200px'
		});
		scrollTo(0, 500);
		await focus();
		await frames();
		scrollTo(0, 1200);
		await frames();
		expect(trigger().getBoundingClientRect().bottom).toBeLessThan(0);
		expect(off()).toEqual([0, 0]);
		expect(popup().getBoundingClientRect().bottom).toBeLessThan(0);
	});

	it.each<[string, (rerender: (props: object) => Promise<void>) => unknown]>([
		['its text changes', (rerender) => rerender({ text: 'Quite a lot more than there was' })],
		['its trigger grows', (rerender) => rerender({ own: { style: 'padding: 20px 60px' } })],
		['the page grows above it', (rerender) => rerender({ before: 60 })],
		['the window narrows', () => page.viewport(900, 720)],
		['what it is in scrolls', () => document.getElementById('box')!.scrollBy(0, 40)]
	])('is still beside its trigger when %s', async (_, change) => {
		const { rerender } = await render(TooltipPage, {
			boxId: 'box',
			after: 1000,
			style: 'height: 300px; padding: 100px 0; overflow: auto; text-align: center'
		});
		await focus();
		await frames();
		const before = popup().getBoundingClientRect();
		await change(rerender);
		await expect
			.poll(() => {
				const { left, top } = popup().getBoundingClientRect();
				return left === before.left && top === before.top;
			})
			.toBe(false);
		expect(off()).toEqual([0, 0]);
	});

	it('is on another side once a lower window has no room for it', async () => {
		await render(TooltipPage, { style: 'padding: 400px' });
		await focus();
		await frames();
		expect(popup().dataset.direction).toBe('s');
		await page.viewport(1280, 400 + trigger().offsetHeight + 5);
		await expect.poll(() => popup().dataset.direction).toBe('n');
		expect(off()).toEqual([0, 0]);
	});

	it('follows a trigger that stays where it is as the page scrolls', async () => {
		await render(TooltipPage, { style: 'position: fixed; top: 100px; left: 300px', before: 3000 });
		await focus();
		await frames();
		scrollTo(0, 500);
		await expect.poll(() => scrollY).toBe(500);
		await expect.poll(() => off()).toEqual([0, 0]);
	});

	it("keeps its place, and the app's own style, as that changes", async () => {
		const { rerender } = await render(TooltipPage, { popupStyle: 'color: red' });
		await focus();
		const place = () => popup().style.getPropertyValue('--tooltip-top');
		const was = place();
		expect(was).toMatch(/^\d+(\.\d+)?px$/);
		expect(popup().style.color).toBe('red');
		await rerender({ popupStyle: 'color: blue' });
		expect(popup().style.color).toBe('blue');
		expect(place()).toBe(was);
	});
});

describe("Tooltip's look", () => {
	// Each shape that looks otherwise than the others. What a shortcut is drawn as has its own tests.
	it.each([
		'plain',
		...directions.map((direction) => `direction-${direction}`),
		'empty',
		'shortcut',
		'shortcuts',
		'shortcutAlone',
		'shortcutsAlone',
		'partsAs'
	])("is Primer's: %s", async (shape) => {
		add('style').textContent =
			'span { display: inline; margin: 9px; clip: rect(0, 0, 0, 0); white-space: pre }' +
			hintStyles +
			primerStyles;
		const theirs = add('div');
		const { container } = await render(TooltipCases, { drawn: tooltips[shape] });
		await focus(container.querySelector<HTMLElement>('button, a')!);
		theirs.innerHTML = primerMarkup[shape];
		const [ours, primers] = [container, theirs].map((box) =>
			box.querySelector<HTMLElement>('[popover]')!
		);
		primers.popover = 'manual';
		primers.setAttribute('style', ours.getAttribute('style') ?? '');
		primers.dataset.direction = ours.dataset.direction;
		if (isOpen(ours)) primers.showPopover();
		const animations = [ours, primers].map((box) => box.getAnimations());
		const [frames, primersFrames] = animations.map((ones) =>
			ones.flatMap(({ effect }) => (effect as KeyframeEffect).getKeyframes())
		);
		expect(frames).toEqual(primersFrames);
		expect(frames).toHaveLength(isOpen(ours) ? 2 : 0);
		for (const animation of animations.flat()) animation.finish();

		const compare = (mine: Element, its: Element, part?: string) => {
			const [have, want] = [getComputedStyle(mine, part), getComputedStyle(its, part)];
			for (const name of want) {
				// Svelte names a component's animations after it. What fills the space to the trigger is
				// set out otherwise on its left and right, as the port's is right in either direction.
				if (name === 'animation-name') continue;
				if (part && /^(inset-inline|left|right|margin-(left|inline))/.test(name)) continue;
				expect(have.getPropertyValue(name), `${part ?? mine.tagName} ${name}`).toBe(
					want.getPropertyValue(name)
				);
			}
		};
		compare(ours, primers);
		compare(ours, primers, '::after');
		expect(ours.children.length).toBe(primers.children.length);
		[...ours.children].forEach((child, index) => compare(child, primers.children[index]));
	});

	it.each(['Control+K', ['Control+K', 'K']])(
		'has as much space before the shortcut in either direction of text: %s',
		async (keybindingHint) => {
			await render(TooltipPage, { keybindingHint, style: inTheMiddle });
			await focus();
			const [text, hint] = popup().children;
			const space = typeof keybindingHint === 'string' ? '6px' : '8px';
			for (const [dir, margins] of [
				['ltr', [space, '0px']],
				['rtl', ['0px', space]]
			] as const) {
				document.documentElement.dir = dir;
				const { marginLeft, marginRight } = getComputedStyle(hint);
				expect([marginLeft, marginRight]).toEqual(margins);
			}
			expect(text.textContent).toMatch(/^More/);
		}
	);

	describe.runIf(server.browser === 'chromium')('for a reader who asks for', () => {
		afterEach(async () => {
			await cdp().send('Emulation.setEmulatedMedia', { features: [] });
		});

		const ask = (name: string, value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name, value }] });

		it('less motion, appears at once', async () => {
			await ask('prefers-reduced-motion', 'reduce');
			await render(TooltipPage);
			await focus();
			expect(isOpen()).toBe(true);
			expect(popup().getAnimations()).toEqual([]);
		});

		it('their own colors, is outlined', async () => {
			await render(TooltipPage);
			await focus();
			expect(getComputedStyle(popup()).outlineStyle).toBe('none');
			await ask('forced-colors', 'active');
			const { outlineStyle, outlineWidth } = getComputedStyle(popup());
			expect([outlineStyle, outlineWidth]).toEqual(['solid', '1px']);
		});
	});
});

describe('Tooltip, hydrated', () => {
	it.each([
		['a tooltip', TooltipPage, serverMarkup, { keybindingHint: 'Mod+K' }],
		['the parts of one', TooltipParts, serverParts, { root: { defaultOpen: true } }]
	] as const)('takes over %s the server drew', async (name, component, markup, props) => {
		const target = add('div');
		target.innerHTML = markup;
		const elements = [...target.querySelectorAll('*')];
		const app = hydrate(component as Component<object>, { target, props });
		await tick();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		expect(isOpen()).toBe(name !== 'a tooltip');
		await focus();
		expect(isOpen()).toBe(true);
		expect(trigger().getAttribute('aria-describedby')).toBe(target.querySelector('[id]')!.id);
		await unmountApp(app);
	});
});
