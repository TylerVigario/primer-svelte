// @primer/react 38.50.0's tests of UnderlineNav (packages/react/src/UnderlineNav/UnderlineNav.test.tsx), and
// what the port does beyond them. Its tests of a component as `as`, of the deprecated `icon` and of the
// attribute it keeps a label's text in are left out, as those are. The comparison with what Primer draws is
// in UnderlineNavPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { served, type UnderlineItemCase } from '../../testing/UnderlineNavMarkup.js';
import serverMarkup from '../../testing/UnderlineNav.server.txt?raw';
import UnderlineNavCase from './UnderlineNavCase.test.svelte';
import UnderlineNavItem from './UnderlineNavItem.svelte';
import UnderlineNavSite from './UnderlineNavSite.test.svelte';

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
	window.scrollTo(0, 0);
	for (const element of added.splice(0)) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const item = (text: string, own?: Record<string, unknown>): UnderlineItemCase => ({ text, own });
const repository: UnderlineItemCase[] = [
	{ ...item('Code', { 'aria-current': 'page' }), icon: true },
	{ ...item('Issues', { counter: 120 }), icon: true },
	{ ...item('Pull Requests', { counter: 13 }), icon: true },
	item('Actions', { counter: 4 }),
	{ ...item('Insights'), icon: true }
];

const named = (role: string, name: string) => page.getByRole(role, { name, exact: true });
const link = (name: string) => named('link', name);
const nav = () => document.querySelector('nav')!;
/** An item's label, without the copy of it in bold. */
const labelOf = (element: Element) =>
	[...element.querySelector('[data-component="text"]')!.childNodes]
		.filter((node) => node.nodeType === Node.TEXT_NODE)
		.map((node) => node.textContent)
		.join('');
const items = () => [...nav().querySelectorAll('li:not([role])')];
const moreButton = () =>
	document.querySelector<HTMLElement>('[data-component="overflow-menu-button"]')!;
const menuItems = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];

/** What is where: the items one can see, whether there is a button for more, and the items it has. */
const placed = () => {
	const isShown = (element: Element) => element.checkVisibility({ visibilityProperty: true });
	const [shown, hidden] = [true, false].map((wanted) =>
		items().filter((element) => isShown(element) === wanted)
	);
	return `${shown.map(labelOf).join(' ')}${isShown(moreButton()) ? ' | ' : ''}${hidden.map(labelOf).join(' ')}`;
};

const letters = ['A', 'B', 'C', 'D', 'E'];

/** Draws items of 100 pixels each. Two of them have room in the width of 400 pixels. */
async function drawNarrow(props: Parameters<typeof render<typeof UnderlineNavSite>>[1] = {}) {
	const drawn = await render(UnderlineNavSite, { first: letters, width: 400, ...props });
	await expect.poll(placed).toBe('A B | C D E');
	return drawn;
}

async function openMenu() {
	await userEvent.click(moreButton());
	await expect.poll(menuItems).not.toEqual([]);
}

/** Focuses an element as the keyboard does. Safari's Tab can pass over links. */
async function focus(element: Element) {
	await userEvent.keyboard('{F8}');
	(element as HTMLElement).focus();
}

describe('UnderlineNav', () => {
	it('defaults href for native anchor items', async () => {
		await render(UnderlineNavCase, { items: [item('Code')] });
		await expect.element(link('Code')).toHaveAttribute('href', '#');
	});

	it('renders aria-current attribute to be pages when an item is selected', async () => {
		await render(UnderlineNavCase, { items: repository });
		await expect.element(link('Code')).toHaveAttribute('aria-current', 'page');
	});

	it('renders aria-label attribute correctly', async () => {
		await render(UnderlineNavCase, { items: repository });
		const navs = page.getByRole('navigation');
		expect(navs.elements()).toHaveLength(1);
		expect(navs.element().tagName).toBe('NAV');
		await expect.element(navs).toHaveAttribute('aria-label', 'Repository');
	});

	it('renders icons correctly', async () => {
		await render(UnderlineNavCase, { items: repository });
		expect(nav().querySelectorAll('ul svg')).toHaveLength(4);
	});

	it('hides icons below the medium breakpoint by default', async () => {
		await render(UnderlineNavCase, { items: repository });
		await expect
			.element(page.getByRole('navigation'))
			.toHaveAttribute('data-hide-icons-breakpoint', 'medium');
	});

	it('supports always showing icons', async () => {
		await render(UnderlineNavCase, { items: repository, own: { hideIconsBreakpoint: null } });
		await expect
			.element(page.getByRole('navigation'))
			.not.toHaveAttribute('data-hide-icons-breakpoint');
	});

	it('fires onSelect on click', async () => {
		const onSelect = vi.fn();
		await render(UnderlineNavSite, { first: ['A', 'B'], itemProps: { onSelect } });
		await userEvent.click(link('A'));
		expect(onSelect).toHaveBeenCalledTimes(1);
	});

	it('fires onSelect on keypress, once for each key', async () => {
		const onSelect = vi.fn();
		await render(UnderlineNavSite, { first: ['A', 'B'], itemProps: { onSelect } });
		await focus(link('A').element());
		await userEvent.keyboard('{Enter}');
		expect(onSelect).toHaveBeenCalledTimes(1);
		await userEvent.keyboard(' ');
		expect(onSelect).toHaveBeenCalledTimes(2);
		await userEvent.keyboard('x');
		expect(onSelect).toHaveBeenCalledTimes(2);
	});

	it('respects counter prop', async () => {
		await render(UnderlineNavCase, { items: repository });
		const counter = link('Issues (120)').element().querySelector('[data-component="counter"]')!;
		expect(counter.firstElementChild!.textContent).toBe('120');
		expect(counter.firstElementChild).toHaveAttribute('aria-hidden', 'true');
		// With a non-breaking space.
		expect(counter.lastElementChild!.textContent).toBe('\u00A0(120)');
	});

	it('takes a class on the nav and on an item', async () => {
		await render(UnderlineNavCase, {
			own: { class: 'mine' },
			items: [item('Code', { class: 'its' })]
		});
		expect([...nav().classList]).toEqual(expect.arrayContaining(['mine', 'UnderlineWrapper']));
		expect([...link('Code').element().classList]).toEqual(
			expect.arrayContaining(['its', 'UnderlineItem'])
		);
	});

	it('respects loadingCounters prop', async () => {
		await render(UnderlineNavCase, { items: repository, own: { loadingCounters: true } });
		const loading = items().map((element) => element.querySelectorAll('.LoadingCounter').length);
		expect(loading).toEqual([0, 1, 1, 1, 0]);
		await expect.element(link('Actions')).toBeInTheDocument();
	});

	it('renders a visually hidden h2 heading for screen readers when aria-label is present', async () => {
		await render(UnderlineNavCase, { items: repository });
		const heading = named('heading', 'Repository navigation').element();
		expect(heading.tagName).toBe('H2');
		expect(heading.nextElementSibling).toBe(nav());
		expect(getComputedStyle(heading).width).toBe('1px');
	});

	it('renders anchor attributes', async () => {
		const attributes = {
			href: '/docs',
			download: 'file.txt',
			hreflang: 'en',
			referrerpolicy: 'no-referrer',
			title: 'Docs'
		};
		await render(UnderlineNavCase, { items: [item('Docs', attributes)] });
		for (const [name, value] of Object.entries(attributes))
			await expect.element(link('Docs')).toHaveAttribute(name, value);
	});

	it('passes anchor attributes to overflow menu items', async () => {
		await drawNarrow({ itemProps: { hreflang: 'en', target: '_blank' } });
		await openMenu();
		const last = named('menuitem', 'E');
		await expect.element(last).toHaveAttribute('href', '#E');
		await expect.element(last).toHaveAttribute('hreflang', 'en');
		await expect.element(last).toHaveAttribute('target', '_blank');
	});

	// Safari's Tab passes over links, as its settings have it.
	it.runIf(server.browser === 'chromium')(
		'should move focus to the next/previous item on the list with the tab key',
		async () => {
			await render(UnderlineNavCase, { items: repository });
			await userEvent.tab();
			await expect.element(link('Code')).toHaveFocus();
			await userEvent.tab();
			await expect.element(link('Issues (120)')).toHaveFocus();
			await userEvent.tab({ shift: true });
			await expect.element(link('Code')).toHaveFocus();
		}
	);
});

describe("UnderlineNav, beyond Primer's tests", () => {
	it('throws in development with more than one current item, in a component of the page too', async () => {
		const message = 'Only one current element is allowed';
		const current = { 'aria-current': 'page' } as const;
		await expect(
			render(UnderlineNavSite, { first: ['A'], own: ['B'], itemProps: current })
		).rejects.toThrow(message);
		cleanup();
		await expect(render(UnderlineNavSite, { own: ['A', 'B'], itemProps: current })).rejects.toThrow(
			message
		);
	});

	it('throws in development without a label, and an item without a nav around it', async () => {
		await expect(render(UnderlineNavSite, { first: ['A'], 'aria-label': '' })).rejects.toThrow(
			'Use the `aria-label` prop'
		);
		cleanup();
		await expect(render(UnderlineNavItem, {})).rejects.toThrow('goes in an UnderlineNav');
	});

	it('takes the words for no as such, and any other as the current one', async () => {
		const values = ['false', false, null, undefined, 'location'];
		await render(UnderlineNavCase, {
			items: values.map((value, index) => item(`Item ${index}`, { 'aria-current': value }))
		});
		const lines = items().map(
			({ firstElementChild }) => getComputedStyle(firstElementChild!, '::after').backgroundColor
		);
		expect(lines.map((color) => color !== 'rgba(0, 0, 0, 0)')).toEqual([
			false,
			false,
			false,
			false,
			true
		]);
	});

	it('passes its attributes on', async () => {
		await render(UnderlineNavSite, {
			first: ['A'],
			id: 'mine',
			'data-sveltekit-preload-data': 'tap'
		});
		expect(nav().id).toBe('mine');
		expect(nav()).toHaveAttribute('data-sveltekit-preload-data', 'tap');
	});

	it('keeps its items in place as another one is the current one', async () => {
		const { rerender } = await render(UnderlineNavCase, { items: [item('Code'), item('Issues')] });
		const boxes = () =>
			items().map((element) => element.getBoundingClientRect().toJSON() as object);
		const before = boxes();
		const weight = () =>
			getComputedStyle(items()[0].querySelector('[data-component="text"]')!).fontWeight;
		expect(weight()).toBe('400');
		await rerender({ items: [item('Code', { 'aria-current': 'page' }), item('Issues')] });
		expect(weight()).toBe('600');
		expect(boxes()).toEqual(before);
	});

	it('hides its icons where it is narrower than the breakpoint', async () => {
		const breakpoints = {
			xsmall: 320,
			small: 544,
			medium: 768,
			large: 1012,
			xlarge: 1280,
			xxlarge: 1400
		};
		await page.viewport(1500, 720);
		const { rerender } = await render(UnderlineNavCase, { items: repository.slice(0, 1) });
		const icon = () => nav().querySelector('[data-component="icon"]')!.checkVisibility();
		for (const [hideIconsBreakpoint, width] of Object.entries(breakpoints)) {
			await rerender({ own: { hideIconsBreakpoint, variant: 'flush' }, width });
			expect(icon(), hideIconsBreakpoint).toBe(true);
			await rerender({ width: width - 1 });
			expect(icon(), hideIconsBreakpoint).toBe(false);
		}
		await rerender({ own: { hideIconsBreakpoint: null } });
		expect(icon()).toBe(true);
	});

	describe('selecting an item', () => {
		const handlers = (calls: string[]): Record<string, unknown> => ({
			onclick: (event: Event) => calls.push(event.type),
			onkeydown: (event: KeyboardEvent) => calls.push(`${event.type} ${event.key}`),
			onSelect: (event: Event) => calls.push(`select by ${event.type}`)
		});

		it("calls the page's own handlers first", async () => {
			const calls: string[] = [];
			await render(UnderlineNavSite, { first: ['A'], itemProps: handlers(calls) });
			await userEvent.click(link('A'));
			expect(calls.splice(0)).toEqual(['click', 'select by click']);
			await focus(link('A').element());
			calls.splice(0);
			await userEvent.keyboard('{Enter}');
			expect(calls.splice(0)).toEqual(['keydown Enter', 'click', 'select by click']);
			await userEvent.keyboard(' ');
			expect(calls).toEqual(['keydown  ', 'select by keydown']);
		});

		it('is prevented by them', async () => {
			const onSelect = vi.fn();
			const prevent = (event: Event) => event.preventDefault();
			await render(UnderlineNavSite, {
				first: ['A'],
				itemProps: { onSelect, onclick: prevent, onkeydown: prevent }
			});
			await userEvent.click(link('A'));
			await focus(link('A').element());
			await userEvent.keyboard(' ');
			expect(onSelect).not.toHaveBeenCalled();
		});

		it.each([
			['scrolls the page with Space only where nothing is called', undefined, true],
			["doesn't scroll the page with Space where it is called", () => {}, false]
		])('%s', async (_name, onSelect, scrolls) => {
			await render(UnderlineNavSite, { first: ['A'], itemProps: { onSelect } });
			let isPrevented: boolean | undefined;
			const listen = (event: Event) => (isPrevented = event.defaultPrevented);
			window.addEventListener('keydown', listen);
			await focus(link('A').element());
			await userEvent.keyboard(' ');
			window.removeEventListener('keydown', listen);
			expect(isPrevented).toBe(!scrolls);
		});

		it('works for a button, once for each key', async () => {
			const onSelect = vi.fn();
			await render(UnderlineNavCase, { items: [item('Code', { as: 'button', onSelect })] });
			const button = named('button', 'Code');
			await expect.element(button).not.toHaveAttribute('href');
			await focus(button.element());
			await userEvent.keyboard('{Enter}');
			expect(onSelect).toHaveBeenCalledTimes(1);
			await userEvent.keyboard(' ');
			expect(onSelect).toHaveBeenCalledTimes(2);
			expect(onSelect.mock.calls.map(([event]) => (event as Event).type)).toEqual([
				'click',
				'click'
			]);
		});

		it('works from the menu, which closes', async () => {
			const calls: string[] = [];
			await drawNarrow({ itemProps: handlers(calls) });
			await openMenu();
			await userEvent.click(named('menuitem', 'D'));
			expect(calls).toEqual(['click', 'select by click']);
			await expect.poll(menuItems).toEqual([]);
			expect(location.hash).toBe('#D');
		});

		it.each([
			['Enter', '{Enter}', '#C'],
			['Space', ' ', '#C']
		])('works from the menu with %s, which follows the link', async (_name, key, hash) => {
			location.hash = '';
			const onSelect = vi.fn();
			const onkeydown = vi.fn();
			await drawNarrow({ itemProps: { onSelect, onkeydown } });
			await openMenu();
			await expect.element(named('menuitem', 'C')).toHaveFocus();
			await userEvent.keyboard(key);
			expect(onSelect).toHaveBeenCalledOnce();
			expect(onkeydown).toHaveBeenCalledOnce();
			await expect.poll(menuItems).toEqual([]);
			expect(location.hash).toBe(hash);
		});

		it.each(['{Enter}', ' '])('works from the menu for a button: "%s"', async (key) => {
			const onSelect = vi.fn();
			await render(UnderlineNavCase, {
				width: 400,
				items: letters.map((text) => item(text, { as: 'button', style: 'width: 100px;', onSelect }))
			});
			await expect.poll(placed).toBe('A B | C D E');
			await openMenu();
			expect(menuItems().map(({ localName }) => localName)).toEqual(['button', 'button', 'button']);
			await userEvent.keyboard(key);
			expect(onSelect).toHaveBeenCalledOnce();
			await expect.poll(menuItems).toEqual([]);
		});
	});

	describe('its menu', () => {
		it('has the items there is no room for, in their order', async () => {
			const { rerender } = await drawNarrow({ first: ['A', 'B'], own: ['C', 'D'], last: ['E'] });
			await openMenu();
			expect(menuItems().map((element) => element.textContent)).toEqual(['C', 'D', 'E']);
			await rerender({ width: 500 });
			await expect.poll(placed).toBe('A B C | D E');
			await expect
				.poll(() => menuItems().map((element) => element.textContent))
				.toEqual(['D', 'E']);
			await rerender({ width: 800 });
			await expect.poll(placed).toBe('A B C D E');
			await expect.poll(menuItems).toEqual([]);
			await rerender({ width: 400 });
			await expect.poll(placed).toBe('A B | C D E');
			expect(menuItems()).toEqual([]);
		});

		it('follows its items as they come and go', async () => {
			const { rerender } = await drawNarrow();
			await rerender({ first: ['A', 'B'] });
			await expect.poll(placed).toBe('A B');
			await rerender({ first: ['A', 'B', 'C'] });
			await expect.poll(placed).toBe('A B C');
			await rerender({ first: ['A', 'B', 'X', 'C', 'Y'] });
			await expect.poll(placed).toBe('A B | X C Y');
			await openMenu();
			expect(menuItems().map((element) => element.textContent)).toEqual(['X', 'C', 'Y']);
		});

		it('has them in the order they have come to be in', async () => {
			const { rerender } = await drawNarrow();
			await openMenu();
			await userEvent.keyboard('{Escape}');
			await rerender({ first: ['A', 'B', 'E', 'D', 'C'] });
			await openMenu();
			expect(menuItems().map((element) => element.textContent)).toEqual(['E', 'D', 'C']);
		});

		it('takes its items out of the reach of the keyboard and of screen readers in the row', async () => {
			await drawNarrow({ itemProps: { tabindex: 0 } });
			const [a, , c] = items();
			expect(a).not.toHaveAttribute('aria-hidden');
			expect(a.querySelector('a')).toHaveAttribute('tabindex', '0');
			expect(c).toHaveAttribute('aria-hidden', 'true');
			expect(c.querySelector('a')).toHaveAttribute('tabindex', '-1');
		});

		it('has a button that says so where the current item is in it', async () => {
			const { rerender } = await drawNarrow({ current: 'D' });
			const current = named('button', 'More items, including current item');
			await expect.element(current).toHaveAttribute('data-current', 'true');
			await openMenu();
			await expect.element(named('menuitem', 'D')).toHaveAttribute('aria-current', 'page');
			await userEvent.keyboard('{Escape}');
			await rerender({ current: 'A' });
			await expect.element(named('button', 'More items')).not.toHaveAttribute('data-current');
		});

		it("doesn't repeat the ids of its items", async () => {
			await render(UnderlineNavCase, {
				width: 400,
				items: letters.map((text) => item(text, { id: text, style: 'width: 100px;' }))
			});
			await expect.poll(placed).toBe('A B | C D E');
			await openMenu();
			for (const text of letters) expect(document.querySelectorAll(`#${text}`)).toHaveLength(1);
			expect(items().map(({ firstElementChild }) => firstElementChild!.id)).toEqual(letters);
		});

		it('marks only the current item, at the side its text starts', async () => {
			const draw = (value: string | false) =>
				drawNarrow({ itemProps: { 'aria-current': value as 'false' } });
			const line = (element: Element) => getComputedStyle(element, '::after');
			const { rerender } = await draw('false');
			await openMenu();
			expect(menuItems().map((element) => line(element).content)).toEqual(['none', 'none', 'none']);
			await rerender({ itemProps: undefined, current: 'D' });
			await expect.element(named('menuitem', 'D')).toHaveAttribute('aria-current', 'page');
			const d = named('menuitem', 'D').element();
			expect(line(d).left).toBe('0px');
			document.documentElement.dir = 'rtl';
			expect(line(d).right).toBe('0px');
			expect(line(d).width).toBe('2px');
		});

		it('has a button that goes with the last item in it, which the stylesheet is not to keep', async () => {
			// On a page where nothing else changes, Safari goes on with an animation that has shown the button.
			const isLookedFor = () => getComputedStyle(nav()).animationName !== 'none';
			const { rerender } = await drawNarrow();
			expect(isLookedFor()).toBe(false);
			await rerender({ first: ['A', 'B'] });
			await expect.poll(placed).toBe('A B');
			expect(isLookedFor()).toBe(true);
			await rerender({ first: letters });
			await expect.poll(placed).toBe('A B | C D E');
			expect(isLookedFor()).toBe(false);
		});

		it('has the counters that there are, a zero among them', async () => {
			const counters = [undefined, undefined, 0, null, 'many'];
			await render(UnderlineNavCase, {
				width: 400,
				items: letters.map((text, index) =>
					item(text, { style: 'width: 100px;', counter: counters[index] })
				)
			});
			await expect.poll(placed).toBe('A B | C D E');
			await openMenu();
			for (const name of ['C (0)', 'D', 'E (many)'])
				await expect.element(named('menuitem', name)).toBeInTheDocument();
			expect(document.querySelectorAll('[role="menu"] [data-component="counter"]')).toHaveLength(2);
		});

		it("isn't there for a border and a padding of the app's", async () => {
			add('style', document.head).textContent =
				'nav.mine { box-sizing: content-box; border: 10px solid; padding-block: 20px; }';
			await render(UnderlineNavSite, { first: ['A', 'B'], class: 'mine' });
			await expect.poll(placed).toBe('A B');
			const { borderTopWidth, paddingTop } = getComputedStyle(nav());
			expect([borderTopWidth, paddingTop, nav().offsetHeight]).toEqual(['0px', '8px', 48]);
		});

		it('has loading counters only for the items with a counter', async () => {
			const { rerender } = await render(UnderlineNavCase, {
				width: 400,
				own: { loadingCounters: true },
				items: letters.map((text, index) =>
					item(text, { style: 'width: 100px;', counter: index === 3 ? 12 : undefined })
				)
			});
			await expect.poll(placed).toBe('A B | C D E');
			await openMenu();
			const loading = () =>
				menuItems().map((element) => element.querySelectorAll('.LoadingCounter').length);
			expect(loading()).toEqual([0, 1, 0]);
			await rerender({ own: undefined });
			expect(loading()).toEqual([0, 0, 0]);
			await expect.element(named('menuitem', 'D (12)')).toBeInTheDocument();
		});
	});

	describe('the focus', () => {
		it('goes to the button of the menu as the item that has it goes into the menu', async () => {
			const { rerender } = await render(UnderlineNavSite, { first: letters });
			await expect.poll(placed).toBe('A B C D E');
			await focus(link('D').element());
			await rerender({ width: 400 });
			await expect.element(named('button', 'More items')).toHaveFocus();
			await rerender({ width: 300 });
			await expect.poll(placed).toBe('A | B C D E');
			await expect.element(named('button', 'More items')).toHaveFocus();
		});

		it("doesn't have the row scroll to an item that is cut off", async () => {
			await drawNarrow();
			nav().scrollTop = 48;
			expect(nav().scrollTop).toBe(48);
			await expect.poll(() => nav().scrollTop).toBe(0);
			expect(placed()).toBe('A B | C D E');
		});

		it('stays where it is as other items go into the menu', async () => {
			const { rerender } = await render(UnderlineNavSite, { first: letters });
			await expect.poll(placed).toBe('A B C D E');
			await focus(link('A').element());
			await rerender({ width: 400 });
			await expect.poll(placed).toBe('A B | C D E');
			await expect.element(link('A')).toHaveFocus();
			await rerender({ width: 800 });
			await expect.poll(placed).toBe('A B C D E');
			await expect.element(link('A')).toHaveFocus();
		});

		it('goes to the last item as the button of the menu goes', async () => {
			const { rerender } = await drawNarrow();
			await focus(moreButton());
			await rerender({ width: 800 });
			await expect.element(link('E')).toHaveFocus();
		});

		it('goes to the last item as the ones in the menu are removed', async () => {
			const { rerender } = await drawNarrow();
			await focus(moreButton());
			await rerender({ first: ['A', 'B'] });
			await expect.element(link('B')).toHaveFocus();
		});

		it('goes to the first one left in the menu as the item that has it leaves it', async () => {
			const { rerender } = await drawNarrow();
			await openMenu();
			await expect.element(named('menuitem', 'C')).toHaveFocus();
			await rerender({ width: 500 });
			await expect.element(named('menuitem', 'D')).toHaveFocus();
			await rerender({ width: 800 });
			await expect.element(link('E')).toHaveFocus();
		});

		it('stays on an item in the menu as another one leaves it', async () => {
			const { rerender } = await drawNarrow();
			await openMenu();
			await userEvent.keyboard('{End}');
			await expect.element(named('menuitem', 'E')).toHaveFocus();
			await rerender({ width: 500 });
			await expect.poll(() => menuItems().length).toBe(2);
			await expect.element(named('menuitem', 'E')).toHaveFocus();
		});
	});

	it.runIf(server.browser === 'chromium')(
		"marks the current item in Windows' high contrast mode, in the menu too",
		async () => {
			const { rerender } = await drawNarrow({ current: 'D' });
			await openMenu();
			await cdp().send('Emulation.setEmulatedMedia', {
				features: [{ name: 'forced-colors', value: 'active' }]
			});
			try {
				const probe = add('span');
				probe.style.color = 'LinkText';
				const { color } = getComputedStyle(probe);
				const line = getComputedStyle(named('menuitem', 'D').element(), '::after');
				expect(line.backgroundColor).toBe(color);
				expect(getComputedStyle(moreButton(), '::after').backgroundColor).toBe(color);
				await rerender({ current: 'A' });
				expect(getComputedStyle(link('A').element(), '::after').backgroundColor).toBe(color);
			} finally {
				await cdp().send('Emulation.setEmulatedMedia', { features: [] });
			}
		}
	);

	it.runIf(server.browser === 'chromium')(
		'fades its loading counters in and out, but for reduced motion',
		async () => {
			await render(UnderlineNavCase, { items: repository, own: { loadingCounters: true } });
			const fades = () => nav().querySelector('.LoadingCounter')!.getAnimations();
			const steps = (fades()[0].effect as KeyframeEffect).getKeyframes();
			expect(steps.map(({ opacity }) => opacity)).toEqual(['1', '0.2']);
			await cdp().send('Emulation.setEmulatedMedia', {
				features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
			});
			try {
				expect(fades()).toEqual([]);
			} finally {
				await cdp().send('Emulation.setEmulatedMedia', { features: [] });
			}
		}
	);

	it('has a button as wide in right-to-left text', async () => {
		await drawNarrow();
		const { width } = moreButton().getBoundingClientRect();
		document.documentElement.dir = 'rtl';
		await expect
			.poll(() => Math.round(moreButton().getBoundingClientRect().width))
			.toBe(Math.round(width));
	});

	it('takes over what the server has drawn, with every item in its place', async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const boxes = () =>
			[...target.querySelectorAll('li, button')].map(
				(element) => element.getBoundingClientRect().toJSON() as object
			);
		const drawn = [...target.querySelectorAll('*')];
		const before = boxes();
		const app = hydrate(UnderlineNavCase, { target, props: served });
		expect([...target.querySelectorAll('*')]).toEqual(drawn);
		expect(boxes()).toEqual(before);
		await unmountApp(app);
	});
});
