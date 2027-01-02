// @primer/react 38.50.0's tests of ActionBar (packages/react/src/ActionBar/ActionBar.test.tsx), and what the port
// does beyond them. The ones of its `items` are of the items in ActionBar.Menu here. The comparison with what
// Primer draws is in ActionBarPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/ActionBar.server.txt?raw';
import { served, type BarItem } from '../../testing/ActionBarMarkup.js';
import ActionBarButton from './ActionBarButton.svelte';
import ActionBarCase from './ActionBarCase.test.svelte';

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
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const named = (role: string, name: string) => page.getByRole(role, { name, exact: true });
const button = (name: string) => named('button', name);
const menuItem = (name: string) => named('menuitem', name);
const toolbar = () => document.querySelector<HTMLElement>('[role="toolbar"]')!;
const menus = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')];
const isShown = (element: Element) => element.checkVisibility({ visibilityProperty: true });

/** The name of a button of the row, whether or not it is seen. */
const nameOf = (element: Element) =>
	element.getAttribute('aria-label') ??
	(element
		.getAttribute('aria-labelledby')
		?.split(' ')
		.map((id) => document.getElementById(id)?.textContent)
		.join(' ') ||
		element.textContent.trim());

/** What is in the row, and the button for more: the ones one can see, then the ones one can't. */
const placed = () => {
	const buttons = [...toolbar().querySelectorAll('button, a')];
	const names = (wanted: boolean) =>
		buttons.filter((element) => isShown(element) === wanted).map(nameOf);
	const [shown, hidden] = [true, false].map((wanted) => names(wanted).join(' '));
	return `${shown}${hidden && ` / ${hidden}`}`;
};
const menuItems = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
/** What the menus have, a divider as a dash. */
const listed = () =>
	menus().map((menu) =>
		[...menu.children].map((item) => item.querySelector('.ItemLabel')?.textContent.trim() ?? '-')
	);

const letters = ['A', 'B', 'C', 'D', 'E'];
const icons = (names: string[], own?: Record<string, unknown>): BarItem[] =>
	names.map((icon) => ({ icon, own }));
const headings = (own?: Record<string, unknown>): BarItem => ({
	menu: 'Headings',
	items: [{ text: 'Heading 1' }, { text: 'Heading 2' }],
	own
});

/** The width of a bar that has room for `count` buttons of 32 pixels, 8 pixels from each other. */
const room = (count: number) => 32 + count * 40;

/** Draws five buttons where there is room for two and the one for more. */
async function drawNarrow(items: BarItem[] = icons(letters), at = 'A B More items / C D E') {
	const drawn = await render(ActionBarCase, { width: room(3), items });
	await expect.poll(placed).toBe(at);
	return drawn;
}

async function openMore() {
	await userEvent.click(button('More items'));
	await expect.poll(() => menus().length).toBe(1);
}

/** Focuses an element as the keyboard does. */
async function focus(element: Element) {
	await userEvent.keyboard('{F8}');
	(element as HTMLElement).focus();
}

const focused = () => nameOf(document.activeElement!);

describe('ActionBar', () => {
	it('takes a class, its attributes and a ref', async () => {
		const own = { class: 'mine', id: 'bar', 'data-sveltekit-reload': '' };
		await render(ActionBarCase, { own, items: icons(['Bold']) });
		const bar = document.querySelector('[data-component="ActionBar"]')!;
		expect([...bar.classList]).toEqual(expect.arrayContaining(['mine', 'Nav']));
		expect(bar.id).toBe('bar');
		expect(bar).toHaveAttribute('data-sveltekit-reload');
		expect(bar.firstElementChild).toBe(toolbar());
	});

	it('can be named by another element, and has groups that take a class and attributes', async () => {
		const label = add('span');
		label.id = 'label';
		label.textContent = 'Formatting';
		const own = { 'aria-label': undefined, 'aria-labelledby': 'label' };
		const group: BarItem = { group: icons(['Bold']), own: { class: 'mine', id: 'group' } };
		await render(ActionBarCase, { own, items: [group] });
		await expect.element(named('toolbar', 'Formatting')).toBeInTheDocument();
		const drawn = button('Bold').element().closest('#group')!;
		expect([...drawn.classList]).toEqual(expect.arrayContaining(['mine', 'Group']));
	});

	it.each<[string, BarItem]>([
		['IconButton', { icon: 'Default' }],
		['Button', { text: 'Default' }]
	])('should trigger non-disabled %s, by the keyboard too', async (_name, item) => {
		const onclick = vi.fn();
		await render(ActionBarCase, { items: [{ ...item, own: { onclick } }] });
		await userEvent.click(button('Default'));
		expect(onclick).toHaveBeenCalledTimes(1);
		await focus(button('Default').element());
		await userEvent.keyboard('{Enter}');
		await userEvent.keyboard(' ');
		expect(onclick).toHaveBeenCalledTimes(3);
	});

	it.each<[string, BarItem]>([
		['IconButton', { icon: 'Save' }],
		['Button', { text: 'Save' }]
	])('should not trigger a disabled %s, which keeps the focus', async (_name, item) => {
		const onclick = vi.fn();
		await render(ActionBarCase, { items: [{ ...item, own: { onclick, disabled: true } }] });
		const save = button('Save').element() as HTMLButtonElement;
		save.click();
		await focus(save);
		expect(focused()).toBe('Save');
		await userEvent.keyboard('{Enter}');
		await userEvent.keyboard(' ');
		expect(onclick).not.toHaveBeenCalled();
		expect(save.disabled).toBe(false);
		await expect.element(button('Save')).toHaveAttribute('aria-disabled', 'true');
	});

	it('should handle conditional rendering without breaking order', async () => {
		const items = icons(['First', 'Second', 'Third']);
		const { rerender } = await render(ActionBarCase, { items });
		expect(placed()).toBe('First Second Third / More items');
		await rerender({ items: items.slice(1) });
		expect(placed()).toBe('Second Third / More items');
		await rerender({ items });
		expect(placed()).toBe('First Second Third / More items');
	});

	it('should handle zero-width scenarios gracefully', async () => {
		await render(ActionBarCase, { width: 0, own: { flush: true }, items: icons(['Bold']) });
		await expect.poll(() => toolbar().dataset.hasOverflow).toBe('true');
		expect(placed()).toContain('Bold');
	});

	describe('returnFocusRef', () => {
		const items = (returnFocusRef?: Element): BarItem[] => [headings({ returnFocusRef })];
		const openHeadings = async () => {
			await userEvent.click(button('Headings'));
			await expect.poll(() => menus().length).toBe(1);
		};

		it.each(['{Escape}', '{Enter}'])('has the focus once the menu is closed: %s', async (key) => {
			const target = add('button');
			target.textContent = 'Return focus target';
			await render(ActionBarCase, { items: items(target) });
			await openHeadings();
			await expect.element(menuItem('Heading 1')).toHaveFocus();
			await userEvent.keyboard(key);
			await expect.element(button('Return focus target')).toHaveFocus();
			expect(menus()).toEqual([]);
		});

		it('has it from the menu of what has no room, once that closes too', async () => {
			const target = add('button');
			target.textContent = 'Return focus target';
			await drawNarrow(
				[...icons(['A', 'B', 'C']), ...items(target)],
				'A B More items / C Headings'
			);
			await openMore();
			await userEvent.click(menuItem('Headings'));
			await expect.element(menuItem('Heading 1')).toHaveFocus();
			await userEvent.keyboard('{Escape}');
			await expect.element(menuItem('Headings')).toHaveFocus();
			await userEvent.click(menuItem('Headings'));
			await userEvent.click(menuItem('Heading 2'));
			await expect.poll(() => menus().length).toBe(0);
			await expect.element(button('Return focus target')).toHaveFocus();
		});

		it('is the button of the menu if there is none', async () => {
			await render(ActionBarCase, { items: items() });
			await openHeadings();
			await userEvent.keyboard('{Escape}');
			await expect.element(button('Headings')).toHaveFocus();
		});
	});
});

describe("ActionBar, beyond Primer's tests", () => {
	it('has parts that say where they go', async () => {
		await expect(render(ActionBarButton, {})).rejects.toThrow(
			'ActionBar.Button goes in an ActionBar'
		);
	});

	it.each([
		['small', 28],
		['medium', 32],
		['large', 40]
	])('has all its buttons of its size, but one with its own: %s', async (size, height) => {
		const items: BarItem[] = [
			{ icon: 'Bold' },
			{ text: 'Save' },
			headings(),
			{ group: [{ icon: 'Code' }, headings({ id: 'inner' })] },
			{ icon: 'Own', own: { size: 'small' } },
			{ text: 'Its own', own: { size: 'small' } },
			headings({ size: 'small' })
		];
		await render(ActionBarCase, { own: { size }, items });
		const heights = () =>
			[...toolbar().querySelectorAll<HTMLElement>('button')]
				.filter(isShown)
				.map(({ offsetHeight }) => offsetHeight);
		await expect.poll(heights).toEqual([height, height, height, height, height, 28, 28, 28]);
		expect(toolbar().offsetHeight).toBe(height);
		// One that is taller than the bar would be in its menu.
		expect(toolbar().dataset.hasOverflow).toBe('false');
	});

	it('has a button for more of its size', async () => {
		await render(ActionBarCase, { width: 100, own: { size: 'large' }, items: icons(letters) });
		await expect.element(button('More items')).toBeVisible();
		expect((button('More items').element() as HTMLElement).offsetHeight).toBe(40);
	});

	describe('the arrow keys', () => {
		it('go from one button to the next, and around', async () => {
			await render(ActionBarCase, {
				items: [
					...icons(['A']),
					{ divider: true },
					{ group: icons(['B', 'C'], { disabled: true }) },
					headings()
				]
			});
			await userEvent.tab();
			expect(focused()).toBe('A');
			const went = [];
			for (const key of ['ArrowRight', 'ArrowRight', 'End', 'ArrowRight', 'ArrowLeft', 'Home']) {
				await userEvent.keyboard(`{${key}}`);
				went.push(focused());
			}
			expect(went).toEqual(['B', 'C', 'Headings', 'A', 'Headings', 'A']);
			const stops = [...toolbar().querySelectorAll('button')].filter(
				(element) => isShown(element) && element.tabIndex === 0
			);
			expect(stops.map(nameOf)).toEqual(['A']);
		});

		it('follow the direction of the text', async () => {
			document.documentElement.dir = 'rtl';
			await drawNarrow();
			await focus(button('A').element());
			const went = [];
			for (const key of ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight']) {
				await userEvent.keyboard(`{${key}}`);
				went.push(focused());
			}
			expect(went).toEqual(['B', 'More items', 'A', 'More items']);
			const [a, b] = ['A', 'B'].map((name) => button(name).element().getBoundingClientRect().x);
			expect(b).toBeLessThan(a);
		});

		it('pass over what is in the menu', async () => {
			const { rerender } = await drawNarrow();
			await focus(button('B').element());
			await userEvent.keyboard('{ArrowRight}');
			expect(focused()).toBe('More items');
			await userEvent.keyboard('{ArrowRight}');
			expect(focused()).toBe('A');
			await rerender({ width: room(2) });
			await expect.poll(placed).toBe('A More items / B C D E');
			await userEvent.keyboard('{ArrowRight}');
			expect(focused()).toBe('More items');
			await rerender({ width: 600 });
			await expect.poll(placed).toBe('A B C D E / More items');
			await userEvent.keyboard('{End}');
			expect(focused()).toBe('E');
			await userEvent.keyboard('{ArrowRight}');
			expect(focused()).toBe('A');
		});

		it('go on from where they are as the page draws the buttons again', async () => {
			const again = (): BarItem[] =>
				letters.map((icon) => ({
					icon,
					own: { onclick: () => void rerender({ items: again() }) }
				}));
			const { rerender } = await drawNarrow(again());
			await userEvent.click(button('B'));
			await focus(button('B').element());
			await userEvent.keyboard('{ArrowRight}');
			expect(focused()).toBe('More items');
			await userEvent.keyboard('{ArrowLeft}');
			await userEvent.keyboard('{Enter}');
			expect(focused()).toBe('B');
			const stops = () =>
				[...toolbar().querySelectorAll('button')].filter(({ tabIndex }) => tabIndex === 0);
			// One that is in the menu keeps its own, where nothing reaches it.
			expect(stops().filter(isShown).map(nameOf)).toEqual(['B']);
		});
	});

	describe('a click', () => {
		const inForm = async (items: BarItem[], width?: number) => {
			const form = add('form');
			const onsubmit = vi.fn((event: SubmitEvent) => {
				event.preventDefault();
				return event.submitter && nameOf(event.submitter);
			});
			form.addEventListener('submit', onsubmit);
			await render(ActionBarCase, { target: form, props: { items, width } });
			return onsubmit;
		};
		const submit = { type: 'submit' };

		it.each<[string, BarItem]>([
			['IconButton', { icon: 'Save' }],
			['Button', { text: 'Save' }]
		])('submits no form while the %s is disabled', async (_name, item) => {
			const onsubmit = await inForm([{ ...item, own: { ...submit, disabled: true } }]);
			(button('Save').element() as HTMLElement).click();
			expect(onsubmit).not.toHaveBeenCalled();
			cleanup();
			const again = await inForm([{ ...item, own: submit }]);
			await userEvent.click(button('Save'));
			expect(again).toHaveReturnedWith('Save');
		});

		it('submits the form from the menu too', async () => {
			const onsubmit = await inForm(
				[...icons(['A', 'B', 'C']), { text: 'Save', own: submit }],
				room(3)
			);
			await openMore();
			await userEvent.click(menuItem('Save'));
			expect(onsubmit).toHaveReturnedWith('Save');
			await expect.poll(() => menus().length).toBe(0);
		});

		it('follows no link that is disabled', async () => {
			location.hash = '';
			const link = (disabled: boolean): BarItem => ({
				text: 'Help',
				own: { as: 'a', href: '#help', disabled }
			});
			const { rerender } = await render(ActionBarCase, { items: [link(true)] });
			(named('link', 'Help').element() as HTMLElement).click();
			expect(location.hash).toBe('');
			await rerender({ items: [link(false)] });
			(named('link', 'Help').element() as HTMLElement).click();
			expect(location.hash).toBe('#help');
			location.hash = '';
		});

		it("runs the app's handler from the menu, with the button's event and the keys that are held", async () => {
			const seen: unknown[] = [];
			const onclick = (event: MouseEvent) =>
				seen.push([event.type, nameOf(event.currentTarget as Element), event.shiftKey]);
			await drawNarrow(icons(letters, { onclick }));
			await openMore();
			await userEvent.click(menuItem('D'), { modifiers: ['Shift'] });
			await expect.poll(() => menus().length).toBe(0);
			expect(seen).toEqual([['click', 'D', true]]);
			await expect.element(button('More items')).toHaveFocus();
			await userEvent.keyboard('{Enter}');
			await expect.element(menuItem('C')).toHaveFocus();
			await userEvent.keyboard('{Enter}');
			expect(seen[1]).toEqual(['click', 'C', false]);
		});

		it('leaves the menu open where the app prevents its default', async () => {
			await drawNarrow(icons(letters, { onclick: (event: Event) => event.preventDefault() }));
			await openMore();
			await userEvent.click(menuItem('D'));
			expect(menus()).toHaveLength(1);
		});
	});

	describe('its menu', () => {
		it('has what there is no room for, in its order', async () => {
			const items: BarItem[] = [
				...icons(['A', 'B', 'C']),
				{ divider: true },
				{ group: [{ group: icons(['D']) }, { text: 'E', leading: true }] },
				headings()
			];
			const { rerender } = await drawNarrow(items, 'A B More items / C D E Headings');
			await openMore();
			expect(listed()).toEqual([['C', '-', 'D', 'E', 'Headings']]);
			await rerender({ width: 600 });
			await expect.poll(placed).toBe('A B C D E Headings / More items');
			await expect.poll(menus).toEqual([]);
			await rerender({ width: room(3) });
			await expect.poll(placed).toBe('A B More items / C D E Headings');
			expect(menus()).toEqual([]);
		});

		it('follows what is there as it comes and goes, in a group too', async () => {
			const group = (...names: string[]): BarItem[] => [
				...icons(['A', 'B', 'C']),
				{ group: icons(names) }
			];
			const { rerender } = await drawNarrow(group('D', 'E'));
			await openMore();
			expect(listed()).toEqual([['C', 'D', 'E']]);
			await rerender({ items: group('D', 'X', 'E') });
			await expect.poll(listed).toEqual([['C', 'D', 'X', 'E']]);
			await rerender({ items: group('E', 'D') });
			await userEvent.keyboard('{Escape}');
			await expect.poll(menus).toEqual([]);
			await openMore();
			expect(listed()).toEqual([['C', 'E', 'D']]);
			await rerender({ items: icons(['A', 'B']) });
			await expect.poll(placed).toBe('A B / More items');
			await expect.poll(menus).toEqual([]);
		});

		it('has them in the order they have come to be in', async () => {
			const { rerender } = await drawNarrow();
			await openMore();
			expect(listed()).toEqual([['C', 'D', 'E']]);
			await userEvent.keyboard('{Escape}');
			await rerender({ items: icons(['A', 'B', 'E', 'D', 'C']) });
			await openMore();
			expect(listed()).toEqual([['E', 'D', 'C']]);
		});

		it('shows the icon of a text button', async () => {
			await drawNarrow(
				[...icons(['A', 'B']), { text: 'Find', leading: true }, { text: 'Save' }],
				'A B More items / Find Save'
			);
			await openMore();
			const visuals = ['Find', 'Save'].map(
				(name) => menuItem(name).element().querySelectorAll('svg.octicon-search').length
			);
			expect(visuals).toEqual([1, 0]);
		});

		it('has the names of its buttons, wherever these are', async () => {
			for (const [id, text] of Object.entries({ one: 'Bold', two: 'text' })) {
				const label = add('span');
				label.id = id;
				label.textContent = text;
			}
			const named = { 'aria-label': undefined, 'aria-labelledby': 'one two' };
			await drawNarrow(
				[
					...icons(['A', 'B']),
					{ icon: 'C', own: named },
					{ text: 'Save', own: { 'aria-label': 'Save the draft' } },
					{ text: 'Find', own: { 'aria-labelledby': 'one' } }
				],
				'A B More items / Bold text Save the draft Bold'
			);
			await openMore();
			expect(listed()).toEqual([['Bold text', 'Save', 'Find']]);
			for (const name of ['Bold text', 'Save the draft', 'Bold'])
				await expect.element(menuItem(name)).toBeInTheDocument();
		});

		it('has links that are links', async () => {
			location.hash = '';
			const onclick = vi.fn();
			const own = {
				as: 'a',
				href: '#there',
				rel: 'help',
				target: '_self',
				'aria-current': 'page',
				'data-sveltekit-reload': '',
				id: 'link',
				size: 'small',
				onclick
			};
			await drawNarrow(
				[
					...icons(['A', 'B', 'C']),
					{ icon: 'Open', own },
					{ text: 'Help', leading: true, own: { ...own, id: 'help', 'aria-label': 'Help us' } },
					{ text: 'Off', own: { ...own, id: 'off', disabled: true } },
					{ text: 'Wait', own: { ...own, id: 'wait', loading: true } }
				],
				'A B More items / C Open Help us Off Wait'
			);
			await openMore();
			const open = menuItem('Open').element();
			expect(open.localName).toBe('a');
			expect(open.getAttributeNames()).toEqual(
				expect.arrayContaining(['href', 'rel', 'target', 'aria-current', 'data-sveltekit-reload'])
			);
			expect(open.querySelector('svg.octicon-search')).not.toBeNull();
			expect(open.id).not.toBe('link');
			expect(open).not.toHaveAttribute('size');
			expect(menuItem('Off').element().localName).toBe('li');
			await expect.element(menuItem('Off')).toHaveAttribute('aria-disabled', 'true');
			expect(menuItem('Help us').element().localName).toBe('a');
			expect(menuItems().map(({ localName }) => localName)).toEqual(['li', 'a', 'a', 'li', 'li']);
			await userEvent.click(menuItem('Open'));
			expect(onclick).toHaveBeenCalledOnce();
			expect(location.hash).toBe('#there');
			await expect.poll(() => menus().length).toBe(0);
			location.hash = '';
		});

		it.each(['disabled', 'loading'])('has buttons that do nothing while %s', async (state) => {
			const onclick = vi.fn();
			const own = { onclick, [state]: true };
			await drawNarrow(
				[...icons(['A', 'B']), { icon: 'C', own }, { text: 'D', own }, headings(own)],
				'A B More items / C D Headings'
			);
			await openMore();
			for (const name of ['C', 'D', 'Headings']) {
				const item = menuItems().find((element) => element.textContent.includes(name))!;
				await userEvent.click(item, { force: true });
				expect(Boolean(item.querySelector('[data-component="Spinner"]'))).toBe(state === 'loading');
			}
			expect(onclick).not.toHaveBeenCalled();
			expect(menus()).toHaveLength(1);
		});
	});

	describe('ActionBar.Menu', () => {
		const items = (own?: Record<string, unknown>): BarItem[] => [
			...icons(['A', 'B', 'C']),
			{
				menu: 'File',
				items: [
					{ text: 'Rename', own },
					{ divider: true },
					{ text: 'Share', items: [{ text: 'Copy link', own }] }
				]
			}
		];

		it('has the same items in the row and in the menu', async () => {
			const onSelect = vi.fn();
			const { rerender } = await render(ActionBarCase, { items: items({ onSelect }) });
			await userEvent.click(button('File'));
			await expect.poll(listed).toEqual([['Rename', '-', 'Share']]);
			await userEvent.click(menuItem('Rename'));
			expect(onSelect).toHaveBeenCalledTimes(1);
			await expect.poll(menus).toEqual([]);

			await rerender({ width: room(3) });
			await expect.poll(placed).toBe('A B More items / C File');
			await openMore();
			await userEvent.click(menuItem('File'));
			await expect.poll(listed).toEqual([
				['C', 'File'],
				['Rename', '-', 'Share']
			]);
			await userEvent.click(menuItem('Share'));
			await userEvent.click(menuItem('Copy link'));
			expect(onSelect).toHaveBeenCalledTimes(2);
			await expect.poll(menus).toEqual([]);
			await expect.element(button('More items')).toHaveFocus();
		});

		it("runs the app's own handlers first, which can keep it closed", async () => {
			const calls: string[] = [];
			const own = {
				onclick: (event: Event) => {
					calls.push(event.type);
					if (calls.length > 1) event.preventDefault();
				},
				onkeydown: (event: KeyboardEvent) => calls.push(event.key),
				id: 'mine'
			};
			await render(ActionBarCase, { items: [headings(own)] });
			expect(button('Headings').element().id).toBe('mine');
			await userEvent.click(button('Headings'));
			await expect.poll(() => menus().length).toBe(1);
			await userEvent.keyboard('{Escape}');
			await expect.poll(menus).toEqual([]);
			await userEvent.click(button('Headings'));
			expect(calls).toEqual(['click', 'click']);
			expect(menus()).toEqual([]);
			await focus(button('Headings').element());
			calls.splice(0);
			await userEvent.keyboard('{ArrowDown}');
			expect(calls).toEqual(['ArrowDown']);
			await expect.poll(() => menus().length).toBe(1);
		});

		it.each([
			['', items()],
			[', in a group too', [...icons(['A', 'B']), { group: items().slice(2) }]]
		])(
			'closes as its button goes into the menu, whose button has the focus%s',
			async (_, drawn) => {
				const { rerender } = await render(ActionBarCase, { items: drawn });
				await userEvent.click(button('File'));
				await expect.element(menuItem('Rename')).toHaveFocus();
				await rerender({ width: room(3) });
				await expect.poll(placed).toBe('A B More items / C File');
				await expect.poll(menus).toEqual([]);
				await expect.element(button('More items')).toHaveFocus();
				await rerender({ width: 600 });
				await expect.poll(placed).toBe('A B C File / More items');
				expect(menus()).toEqual([]);
			}
		);
	});

	describe('the focus', () => {
		it('goes to the button for more as the one that has it goes into the menu', async () => {
			const items: BarItem[] = [...icons(['A', 'B', 'C']), { group: icons(['D', 'E']) }];
			const { rerender } = await render(ActionBarCase, { items });
			await expect.poll(placed).toBe('A B C D E / More items');
			await focus(button('D').element());
			await rerender({ width: room(3) });
			await expect.element(button('More items')).toHaveFocus();
			await userEvent.keyboard('{ArrowLeft}');
			expect(focused()).toBe('B');
		});

		it('stays where it is as others go', async () => {
			const { rerender } = await render(ActionBarCase, { items: icons(letters) });
			await focus(button('B').element());
			await rerender({ width: room(3) });
			await expect.poll(placed).toBe('A B More items / C D E');
			expect(focused()).toBe('B');
			expect((button('B').element() as HTMLElement).tabIndex).toBe(0);
			await rerender({ width: 600 });
			await expect.poll(placed).toBe('A B C D E / More items');
			expect(focused()).toBe('B');
			expect((button('B').element() as HTMLElement).tabIndex).toBe(0);
		});

		it('goes to the last button as the one for more goes', async () => {
			const { rerender } = await drawNarrow();
			await focus(button('More items').element());
			await rerender({ width: 600 });
			await expect.element(button('E')).toHaveFocus();
		});

		it('goes to the first item left in the menu as the one that has it leaves it', async () => {
			const { rerender } = await drawNarrow();
			await openMore();
			await expect.element(menuItem('C')).toHaveFocus();
			await rerender({ width: room(4) });
			await expect.element(menuItem('D')).toHaveFocus();
			await userEvent.keyboard('{End}');
			await rerender({ width: room(3) });
			await expect.poll(listed).toEqual([['C', 'D', 'E']]);
			await rerender({ width: room(4) });
			await expect.poll(listed).toEqual([['D', 'E']]);
			await expect.element(menuItem('E')).toHaveFocus();
			await rerender({ width: 600 });
			await expect.element(button('E')).toHaveFocus();
			expect(menus()).toEqual([]);
		});
	});

	it.runIf(server.browser === 'chromium')(
		'has a divider to be seen in forced colors, in its menu too',
		async () => {
			const session = cdp();
			await session.send('Emulation.setEmulatedMedia', {
				features: [{ name: 'forced-colors', value: 'active' }]
			});
			onTestFinished(
				async () => void (await session.send('Emulation.setEmulatedMedia', { features: [] }))
			);
			await drawNarrow(
				[
					...icons(['A']),
					{ divider: true },
					...icons(['B', 'C']),
					{ divider: true },
					...icons(['D'])
				],
				'A More items / B C D'
			);
			await openMore();
			const text = add('span');
			text.style.color = 'CanvasText';
			const { color } = getComputedStyle(text);
			const inBar = toolbar().querySelector('.Divider')!;
			const inMenu = menus()[0].querySelector('[data-component="ActionList.Divider"]')!;
			expect(getComputedStyle(inBar, '::before').backgroundColor).toBe(color);
			expect(getComputedStyle(inMenu).backgroundColor).toBe(color);
		}
	);

	it('has a button for more that the stylesheet is not to keep', async () => {
		const isLookedFor = () => getComputedStyle(toolbar()).animationName !== 'none';
		const { rerender } = await drawNarrow();
		expect(isLookedFor()).toBe(false);
		await rerender({ items: icons(['A', 'B']) });
		await expect.poll(placed).toBe('A B / More items');
		expect(isLookedFor()).toBe(true);
	});

	it('takes over what the server has drawn, with every button in its place', async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const boxes = () =>
			[...target.querySelectorAll('button')].map(
				(element) => element.getBoundingClientRect().toJSON() as object
			);
		const drawn = [...target.querySelectorAll('*')];
		const before = boxes();
		const app = hydrate(ActionBarCase, { target, props: served });
		expect([...target.querySelectorAll('*')]).toEqual(drawn);
		expect(boxes()).toEqual(before);
		await unmountApp(app);
	});
});
