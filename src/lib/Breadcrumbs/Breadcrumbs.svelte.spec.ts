// @primer/react 38.50.0's tests of Breadcrumbs (packages/react/src/Breadcrumbs/__tests__), and what the port
// does beyond them. Its tests of a component as `as`, of a crumb outside a Breadcrumbs and of one with
// something beside its link are left out, as those are. The comparison with what Primer draws is in
// BreadcrumbsPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, tick, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/Breadcrumbs.server.txt?raw';
import { served, trails } from '../../testing/BreadcrumbsMarkup.js';
import BreadcrumbsCase from './BreadcrumbsCase.test.svelte';
import BreadcrumbsDialog from './BreadcrumbsDialog.test.svelte';
import BreadcrumbsItem from './BreadcrumbsItem.svelte';
import BreadcrumbsServed from './BreadcrumbsServed.test.svelte';
import BreadcrumbsSite from './BreadcrumbsSite.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

const [width, height] = [window.innerWidth, window.innerHeight];

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As BaseStyles sets it on the page.
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(async () => {
	cleanup();
	vi.restoreAllMocks();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	document.documentElement.style.fontSize = '';
	await page.viewport(width, height);
});

const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

const link = (name: string) => page.getByRole('link', { name, exact: true });
const nav = () => document.querySelector('nav')!;
const button = () => page.getByRole('button', { name: /more breadcrumb item/ });
const menu = () => document.querySelector<HTMLElement>('.MenuOverlay');
const textsOf = (links: Iterable<Element>) =>
	[...links].map((element) => element.textContent.trim());

/** What one sees of the crumbs: those in the row, and a bar for the button. */
const row = () =>
	[...nav().querySelectorAll('ol > li')]
		.filter((item) => item.checkVisibility({ visibilityProperty: true }))
		.map((item) => (item.hasAttribute('data-overflow-menu') ? '|' : textsOf([item])[0]))
		.join(' ');
const inMenu = () => (menu() ? textsOf(menu()!.querySelectorAll('a')).join(' ') : 'closed');

type SiteProps = NonNullable<Parameters<typeof render<typeof BreadcrumbsSite>>[1]>;

/** Draws crumbs of 100 pixels each. */
async function draw(props: Partial<SiteProps>, wanted: string) {
	const drawn = await render(BreadcrumbsSite, { names: letters, ...props } as SiteProps);
	await expect.poll(row).toBe(wanted);
	return drawn;
}

async function openMenu() {
	await userEvent.click(button());
	await expect.poll(menu).not.toBeNull();
}

/** Focuses an element as the keyboard does. Safari's Tab can pass over links. */
async function focus(element: Element) {
	await userEvent.keyboard('{F8}');
	(element as HTMLElement).focus();
}

describe('Breadcrumbs', () => {
	it('renders a nav with a name', async () => {
		await render(BreadcrumbsCase, trails.empty);
		await expect
			.element(page.getByRole('navigation', { name: 'Breadcrumbs', exact: true }))
			.toHaveAttribute('data-component', 'Breadcrumbs');
		expect(nav().tagName).toBe('NAV');
	});

	it('takes attributes, and a name in another language', async () => {
		const own = { 'aria-label': 'Brotkrumen', 'data-sveltekit-noscroll': '', class: 'mine' };
		await render(BreadcrumbsCase, { items: trails.plain.items, own });
		const named = page.getByRole('navigation', { name: 'Brotkrumen', exact: true });
		await expect.element(named).toHaveAttribute('data-sveltekit-noscroll', '');
		await expect.element(named).toHaveClass('mine', 'BreadcrumbsBase');
	});

	it.each(['ltr', 'rtl'])('aligns the first crumb with the %s inline start edge', async (dir) => {
		document.documentElement.dir = dir;
		await render(BreadcrumbsCase, trails.plain);
		const startEdge = dir === 'rtl' ? 'right' : 'left';
		expect(link('Home').element().getBoundingClientRect()[startEdge]).toBeCloseTo(
			nav().getBoundingClientRect()[startEdge],
			1
		);
	});

	it('says which one is the current page', async () => {
		await render(BreadcrumbsCase, trails.plain);
		await expect.element(link('Design')).toHaveAttribute('aria-current', 'page');
		await expect.element(link('Teams')).not.toHaveAttribute('aria-current');
	});

	it('shows all crumbs where they wrap', async () => {
		await draw({ own: { overflow: 'wrap' }, width: 250 }, 'A B C D E F');
		await expect.element(button()).not.toBeInTheDocument();
		const lines = new Set(
			[...nav().querySelectorAll('a')].map((element) => element.getBoundingClientRect().top)
		);
		expect(lines.size).toBe(3);
	});

	it('draws nothing for a crumb that is not there', async () => {
		const { rerender } = await draw({ own: { overflow: 'wrap' }, names: ['A', 'B'] }, 'A B');
		await rerender({ names: ['A'] });
		expect(nav().querySelectorAll('li')).toHaveLength(1);
		await rerender({ names: [] });
		expect(nav().querySelectorAll('li')).toHaveLength(0);
	});

	it.each([
		[undefined, true],
		['page', false],
		['false', true],
		[false, true]
	] as const)('looks like a link unless it is current: aria-current %s', async (value, isLink) => {
		await render(BreadcrumbsCase, {
			items: [
				{ text: 'Home', own: { href: '#home', 'aria-current': value } },
				{ text: 'Link', own: { href: '#link' } }
			]
		});
		const looks: string[] = [];
		for (const name of ['Home', 'Link']) {
			await userEvent.hover(link(name));
			const { color, textDecorationLine } = getComputedStyle(link(name).element());
			looks.push(`${color} ${textDecorationLine}`);
		}
		expect(looks[0] === looks[1]).toBe(isLink);
		expect(looks[1]).toMatch(/ underline$/);
	});

	it('has only the current page in bold where it is spacious', async () => {
		const items = ['page', 'false', undefined].map((value) => ({
			text: `is ${value}`,
			own: { href: '#', 'aria-current': value }
		}));
		await render(BreadcrumbsCase, { own: { variant: 'spacious' }, items });
		const weights = items.map(({ text }) => getComputedStyle(link(text).element()).fontWeight);
		expect(weights).toEqual(['600', '400', '400']);
	});
});

describe('Breadcrumbs with a menu', () => {
	it('puts all but the last four in it, however much room there is', async () => {
		await draw({}, '| C D E F');
		await expect
			.element(page.getByRole('button', { name: '2 more breadcrumb items', exact: true }))
			.toHaveAttribute('aria-expanded', 'false');
	});

	it('does so as it is first drawn, before anything is measured', async () => {
		vi.spyOn(ResizeObserver.prototype, 'observe').mockReturnValue();
		await render(BreadcrumbsSite, { names: letters });
		expect(row()).toBe('| C D E F');
	});

	it('keeps the first one before it with menu-with-root', async () => {
		await draw({ own: { overflow: 'menu-with-root' } }, 'A | D E F');
		await openMenu();
		expect(inMenu()).toBe('B C');
	});

	it('puts more in it as there is less room, so that they fit', async () => {
		const { rerender } = await draw({}, '| C D E F');
		// The button with its separator, and 116 for each crumb but the last.
		for (const [width, wanted] of [
			[543, '| F'],
			[300, '| F'],
			[100, '| F'],
			[544, '| C D E F'],
			[1000, '| C D E F']
		] as const) {
			await rerender({ width });
			await expect.poll(row, { message: `in ${width}` }).toBe(wanted);
			// Collapsed crumbs kept for measurement must not create overflow.
			if (width > 144) expect(nav().scrollWidth).toBe(nav().clientWidth);
		}
	});

	it('has as many in the row as there is room for with menu-with-root', async () => {
		const { rerender } = await draw({ own: { overflow: 'menu-with-root' } }, 'A | D E F');
		// The button with its separator, and 116 for each crumb but the last, which is of 100.
		for (const [width, wanted] of [
			[492, 'A | D E F'],
			[491, 'A | E F'],
			[376, 'A | E F'],
			[375, 'A | F'],
			[260, 'A | F'],
			[259, '| F'],
			[260, 'A | F'],
			[376, 'A | E F']
		] as const) {
			await rerender({ width });
			await expect.poll(row, { message: `in ${width}` }).toBe(wanted);
			const { right } = nav().getBoundingClientRect();
			expect(link('F').element().getBoundingClientRect().right).toBeLessThanOrEqual(right);
		}
	});

	it('keeps crumbs mounted when the collapse point moves', async () => {
		const { rerender } = await draw({}, '| C D E F');
		const drawn = [...nav().querySelectorAll('a')];
		await rerender({ width: 300 });
		await expect.poll(row).toBe('| F');
		await rerender({ width: 1000 });
		await expect.poll(row).toBe('| C D E F');
		expect([...nav().querySelectorAll('a')]).toEqual(drawn);
	});

	it('lists each collapsed crumb once, and hides it from assistive technology', async () => {
		await draw({ width: 300 }, '| F');
		for (const collapsed of nav().querySelectorAll<HTMLElement>('[data-collapsed] a')) {
			collapsed.focus();
			expect(document.activeElement).not.toBe(collapsed);
		}
		expect(textsOf(page.getByRole('link').elements())).toEqual(['before', 'F', 'after']);
		await openMenu();
		expect(inMenu()).toBe('A B C D E');
		expect(textsOf(page.getByRole('link').elements())).toEqual(['before', ...letters, 'after']);
	});

	it.each(['menu', 'menu-with-root'] as const)(
		'never renders an empty menu: %s',
		async (overflow) => {
			await draw({ names: letters.slice(0, 4), own: { overflow } }, 'A B C D');
			await expect.element(button()).not.toBeInTheDocument();
		}
	);

	it('says how many are in it, also for one', async () => {
		const { rerender } = await draw({ names: letters.slice(0, 5) }, '| B C D E');
		await expect.element(button()).toHaveAccessibleName('1 more breadcrumb item');
		await rerender({ names: letters });
		await expect.element(button()).toHaveAccessibleName('2 more breadcrumb items');
	});

	it('follows the crumbs as one goes to another page', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await rerender({ names: letters.slice(0, 4) });
		await expect.poll(row).toBe('A B C D');
		await rerender({ names: [...letters, 'G'] });
		await expect.poll(row).toBe('| D E F G');
		await rerender({ names: ['X', ...letters] });
		await expect.poll(row).toBe('| C D E F');
		await openMenu();
		expect(inMenu()).toBe('X A B');
		await rerender({ names: ['B', 'X', ...letters.filter((name) => name !== 'B')] });
		await expect.poll(inMenu).toBe('B X A');
		expect(row()).toBe('| C D E F');
	});

	it('has the text of a crumb that changes', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await openMenu();
		await rerender({ labels: { A: 'Home' } });
		expect(inMenu()).toBe('Home B');
	});

	it('fits the crumbs again as the text of one changes', async () => {
		const names = letters.slice(0, 3);
		const { rerender } = await draw({ names, wide: 0, width: 600 }, 'A B C');
		const long = 'x'.repeat(200);
		await rerender({ labels: { B: long } });
		await expect.poll(row).toBe('| C');
		await rerender({ labels: {} });
		await expect.poll(row).toBe('A B C');
	});

	it.each([
		['menu', 28],
		['menu-with-root', 28],
		['menu', 40],
		['menu-with-root', 40]
	] as const)('settles and keeps its crumbs inside: %s, %i pixel text', async (overflow, size) => {
		// The separator drawn between crumbs grows with the text, but not the icon used once some are in the
		// menu.
		const names = ['Home', 'Organization', 'Engineering', 'Current'];
		const { rerender } = await draw(
			{
				names,
				wide: 0,
				own: { overflow },
				width: 1400,
				boxStyle: `--text-body-size-medium: ${size}px`
			},
			names.join(' ')
		);
		const seen = new Set<string>();
		for (let width = size === 28 ? 620 : 900; width >= 200; width -= size === 28 ? 17 : 29) {
			await rerender({ width });
			await frames(2);
			const settled = row();
			await frames(1);
			expect(row(), `in ${width}`).toBe(settled);
			expect(settled).toMatch(/Current$/);
			const { right } = nav().getBoundingClientRect();
			for (const item of nav().querySelectorAll('li:not([data-collapsed]) > a'))
				if (settled !== '| Current')
					expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.1);
			seen.add(settled);
		}
		expect(seen.size).toBeGreaterThan(1);
	});

	it('keeps the same crumbs as it is hidden and shown again', async () => {
		const own = { overflow: 'menu-with-root' } as const;
		const { rerender } = await draw({ width: 400, own }, 'A | E F');
		await rerender({ boxStyle: 'display: none' });
		await frames(2);
		expect(nav().querySelectorAll('[data-collapsed]')).toHaveLength(3);
		await rerender({ boxStyle: '' });
		await frames(2);
		expect(row()).toBe('A | E F');
		await rerender({ width: 300 });
		await expect.poll(row).toBe('A | F');
	});

	it('fits them once it is shown, where it is first hidden', async () => {
		const drawn = await render(BreadcrumbsSite, {
			names: letters,
			width: 300,
			boxStyle: 'display: none'
		});
		await frames(2);
		await drawn.rerender({ boxStyle: '' });
		await expect.poll(row).toBe('| F');
	});

	it('has no crumbs in its padding', async () => {
		const own = { style: 'padding-inline: 16px' };
		// 543 of content is below the 544 of a narrow one, with or without padding.
		const { rerender } = await draw({ names: letters.slice(0, 3), width: 575, own }, '| C');
		await frames(2);
		expect(row()).toBe('| C');
		await rerender({ width: 576 });
		await expect.poll(row).toBe('A B C');
	});

	it('settles when crumbs have a min-width smaller than their content', async () => {
		const itemProps = () => ({ style: 'min-width: 3ch' });
		await draw({ names: ['github', 'test-123'], width: 90, itemProps }, '| test-123');
		await frames(3);
		expect(row()).toBe('| test-123');
	});

	it('collapses when it shares a flex row with a sibling that can shrink', async () => {
		const names = letters.slice(0, 2);
		const { container, rerender } = await draw({ names, boxStyle: 'display: flex' }, 'A B');
		expect(nav().getBoundingClientRect().width).toBe(1000);
		const sibling = add('div', container.querySelector('[data-testid="box"]')!);
		sibling.style.cssText = 'flex: 0 1 400px; min-width: 100px;';
		// They only fit if the sibling gives up everything above its least width.
		await rerender({ width: 320 });
		await expect.poll(row).toBe('| B');
	});

	it.each([
		['display: inline-block; width: auto', 'menu', 2, 'one two'],
		['float: left; width: auto', 'menu', 2, 'one two'],
		['width: max-content', 'menu-with-root', 4, 'one two three four'],
		['width: max-content', 'menu-with-root', 6, 'one | four five six']
	] as const)(
		'has room in a box as wide as itself: %s, %s, %i',
		async (style, overflow, count, wanted) => {
			const names = ['one', 'two', 'three', 'four', 'five', 'six'].slice(0, count);
			// Each has another width, of which most aren't whole.
			for (const size of [13, 14, 15.3, 17]) {
				const boxStyle = `${style}; --text-body-size-medium: ${size}px`;
				const { unmount } = await render(BreadcrumbsSite, {
					names,
					wide: 0,
					own: { overflow },
					boxStyle
				});
				await frames(3);
				expect(row(), `at ${size}`).toBe(wanted);
				await unmount();
			}
		}
	);

	it('is measured as it is laid out on a page that is drawn smaller', async () => {
		const own = { overflow: 'menu-with-root' } as const;
		const boxStyle = 'transform: scale(0.5); transform-origin: 0 0';
		const { rerender } = await draw({ own, boxStyle, width: 491 }, 'A | E F');
		await rerender({ width: 492 });
		await expect.poll(row).toBe('A | D E F');
	});

	it('has room in a box as wide as itself on a page that is drawn smaller', async () => {
		const names = letters.slice(0, 3);
		const boxStyle = 'transform: scale(0.5); display: inline-block; width: auto';
		await render(BreadcrumbsSite, { names, wide: 200, boxStyle });
		await frames(3);
		expect(row()).toBe('A B C');
	});

	it('is fitted before the browser reports any size', async () => {
		vi.spyOn(ResizeObserver.prototype, 'observe').mockReturnValue();
		const own = { style: 'padding-inline: 16px; border: 1px solid' };
		const names = letters.slice(0, 3);
		const { unmount } = await render(BreadcrumbsSite, { names, width: 577, own });
		await tick();
		expect(row()).toBe('| C');
		await unmount();
		await render(BreadcrumbsSite, { names, width: 578, own });
		await tick();
		expect(row()).toBe('A B C');
	});

	it('measures its button, which is larger where the text of the page is', async () => {
		document.documentElement.style.fontSize = '20px';
		const own = { overflow: 'menu-with-root' } as const;
		const { rerender } = await draw({ names: letters.slice(0, 3), own }, 'A B C');
		// The button is 35 wide there, and 28 otherwise.
		await rerender({ width: 266 });
		const painted: string[] = [];
		for (let frame = 0; frame < 5; frame++) {
			await frames(1);
			painted.push(row());
		}
		expect(painted.at(-1)).toBe('| C');
		expect(painted, 'at any time').not.toContain('A | C');
		await rerender({ width: 267 });
		await expect.poll(row).toBe('A | C');
	});

	it('has room in a box as wide as itself as its text gets smaller', async () => {
		const own = { overflow: 'menu-with-root' } as const;
		const boxStyle = (size: number) =>
			`display: inline-block; width: auto; --text-body-size-medium: ${size}px`;
		const names = ['one', 'two', 'three'];
		const { rerender } = await draw(
			{ names, wide: 0, own, boxStyle: boxStyle(40) },
			'one two three'
		);
		await rerender({ boxStyle: boxStyle(13) });
		await frames(3);
		expect(row()).toBe('one two three');
	});

	it('is measured as it is laid out in a dialog that grows as it opens', async () => {
		await render(BreadcrumbsDialog, { names: ['Home', 'x'.repeat(20), 'y'.repeat(20)] });
		await frames(3);
		for (const animation of document.getAnimations()) animation.finish();
		await expect.poll(row).toBe(`Home | ${'y'.repeat(20)}`);
	});

	it('starts with the menu closed after switching to wrap and back', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await openMenu();
		await rerender({ own: { overflow: 'wrap' } });
		await expect.poll(row).toBe('A B C D E F');
		await rerender({ own: { overflow: 'menu' } });
		await expect.poll(row).toBe('| C D E F');
		await expect.element(button()).toHaveAttribute('aria-expanded', 'false');
		expect(inMenu()).toBe('closed');
	});

	it('follows its crumbs after switching to wrap and back', async () => {
		const names = letters.slice(0, 3);
		const { rerender } = await draw({ names, wide: 0, width: 600 }, 'A B C');
		await rerender({ own: { overflow: 'wrap' } });
		await frames(2);
		await rerender({ own: { overflow: 'menu' } });
		await frames(2);
		await rerender({ labels: { B: 'x'.repeat(200) } });
		await expect.poll(row).toBe('| C');
	});

	it('stops following crumbs that go, and all of them as it goes', async () => {
		const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
		const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');
		const disconnect = vi.spyOn(ResizeObserver.prototype, 'disconnect');
		const { rerender, unmount } = await draw({ names: letters.slice(0, 3) }, 'A B C');
		const its =
			observe.mock.contexts[observe.mock.calls.findIndex(([element]) => element === nav())];
		const last = link('C').element();
		await rerender({ names: letters.slice(0, 2) });
		await expect.poll(row).toBe('A B');
		expect(unobserve).toHaveBeenCalledWith(last);
		await unmount();
		expect(disconnect.mock.contexts).toContain(its);
	});

	it('has crumbs that are only in it', async () => {
		await expect(render(BreadcrumbsItem, { href: '#' })).rejects.toThrow(
			'Breadcrumbs.Item goes in a Breadcrumbs.'
		);
	});

	it('gives a crumb there what it has in the row, but for its id', async () => {
		const onChoose = vi.fn();
		const itemProps = (name: string) => ({
			id: `id-${name}`,
			title: `Title ${name}`,
			'aria-current': name === 'A' ? ('location' as const) : undefined
		});
		await draw({ itemProps, onChoose }, '| C D E F');
		await openMenu();
		const its = menu()!.querySelector('a')!;
		expect([its.getAttribute('href'), its.title, its.getAttribute('aria-current')]).toEqual([
			'#A',
			'Title A',
			'location'
		]);
		expect(document.querySelectorAll('#id-A')).toHaveLength(1);
		expect(its.id).not.toBe('id-A');
		await userEvent.click(its);
		expect(onChoose).toHaveBeenCalledExactlyOnceWith('A', expect.any(MouseEvent));
	});
});

describe("Breadcrumbs' menu", () => {
	it('opens and closes with its button', async () => {
		await draw({}, '| C D E F');
		await openMenu();
		await expect.element(button()).toHaveAttribute('aria-expanded', 'true');
		// It is a list of links, which isn't what this has a value for.
		await expect.element(button()).not.toHaveAttribute('aria-haspopup');
		await userEvent.click(button());
		await expect.element(button()).toHaveAttribute('aria-expanded', 'false');
		expect(menu()).toBeNull();
	});

	it('closes on Escape, with the focus on its button', async () => {
		await draw({}, '| C D E F');
		await focus(button().element());
		await userEvent.keyboard('{Enter}');
		await expect.poll(menu).not.toBeNull();
		await focus(menu()!.querySelector('a')!);
		await userEvent.keyboard('{Escape}');
		await expect.element(button()).toHaveFocus();
		expect(menu()).toBeNull();
	});

	it('closes when clicking outside', async () => {
		await draw({}, '| C D E F');
		await openMenu();
		await userEvent.click(link('before'));
		await expect.poll(menu).toBeNull();
		await openMenu();
		await userEvent.click(link('F'));
		await expect.poll(menu).toBeNull();
		await openMenu();
		// Where nothing takes the focus, which its button doesn't get.
		await userEvent.click(nav(), { position: { x: 900, y: 5 } });
		await expect.poll(menu).toBeNull();
		await expect.element(button()).not.toHaveFocus();
	});

	it.runIf(server.browser === 'chromium')('has its links after its button for Tab', async () => {
		await draw({}, '| C D E F');
		await openMenu();
		const passed = [];
		for (let presses = 0; presses < 4; presses++) {
			await userEvent.tab();
			passed.push(document.activeElement!.textContent.trim());
		}
		expect(passed).toEqual(['A', 'B', 'C', 'D']);
		expect(inMenu(), 'open while the focus is in the breadcrumbs').toBe('A B');
	});

	it.each(['before', 'after'])('closes as the focus goes to what is %s them', async (name) => {
		const onfocusout = vi.fn();
		await draw({ own: { onfocusout } }, '| C D E F');
		await openMenu();
		await focus(menu()!.querySelector('a')!);
		await focus(link('C').element());
		expect(menu()).not.toBeNull();
		await focus(link(name).element());
		await expect.poll(menu).toBeNull();
		await expect.element(link(name)).toHaveFocus();
		expect(onfocusout).toHaveBeenCalled();
	});

	it('stays open as the window loses the focus', async () => {
		await draw({}, '| C D E F');
		await openMenu();
		const its = menu()!.querySelector('a')!;
		await focus(its);
		its.blur();
		await tick();
		expect(menu()).not.toBeNull();
	});

	it('closes as one of its links is followed, with the focus on its button', async () => {
		const onChoose = vi.fn();
		await draw({ onChoose }, '| C D E F');
		await openMenu();
		await userEvent.click(menu()!.querySelectorAll('a')[1]);
		expect(onChoose).toHaveBeenCalledExactlyOnceWith('B', expect.any(MouseEvent));
		await expect.poll(menu).toBeNull();
		await expect.element(button()).toHaveFocus();
	});

	it('leaves the focus on the last crumb where the page it goes to has no menu', async () => {
		const { rerender } = await draw(
			{ onChoose: () => void rerender({ names: ['A', 'B'] }) },
			'| C D E F'
		);
		await openMenu();
		await userEvent.click(menu()!.querySelectorAll('a')[1]);
		await expect.poll(row).toBe('A B');
		await expect.element(link('B')).toHaveFocus();
	});

	it('gives its button the focus as the crumb that has it goes there', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await focus(link('D').element());
		await rerender({ width: 300 });
		await expect.poll(row).toBe('| F');
		await expect.element(button()).toHaveFocus();
		await focus(link('F').element());
		await rerender({ width: 1000 });
		await expect.poll(row).toBe('| C D E F');
		await expect.element(link('F')).toHaveFocus();
	});

	it('keeps the focus on its button as another crumb comes after the first one', async () => {
		const own = { overflow: 'menu-with-root' } as const;
		const { rerender } = await draw({ own }, 'A | D E F');
		await focus(button().element());
		// It loses it for an instant, as nothing else gets it.
		(button().element() as HTMLElement).blur();
		(button().element() as HTMLElement).focus();
		await tick();
		await rerender({ names: ['A', 'X', 'Y', 'Z', 'D'] });
		await expect.poll(row).toBe('A | Y Z D');
		await expect.element(button()).toHaveFocus();
		await openMenu();
		await focus(menu()!.querySelector('a')!);
		await rerender({ names: letters });
		await expect.poll(row).toBe('A | D E F');
		await expect.element(button()).toHaveFocus();
		// And after Escape, as the menu is still open.
		await userEvent.keyboard('{Escape}');
		await expect.poll(menu).toBeNull();
		await frames(1);
		await rerender({ names: ['A', 'X', 'Y', 'Z', 'D'] });
		await expect.poll(row).toBe('A | Y Z D');
		await expect.element(button()).toHaveFocus();
	});

	it.each(['a link', 'nothing', 'a part of the page that takes no focus'])(
		'leaves the focus on %s as another crumb comes after the first one',
		async (what) => {
			const own = { overflow: 'menu-with-root' } as const;
			const { rerender } = await draw({ own }, 'A | D E F');
			await openMenu();
			await focus(menu()!.querySelector('a')!);
			const last = link('after').element() as HTMLElement;
			if (what === 'a link') await focus(last);
			else if (what === 'nothing') (document.activeElement as HTMLElement).blur();
			else await userEvent.click(nav(), { position: { x: 900, y: 5 } });
			await frames(1);
			last.blur();
			await rerender({ names: ['A', 'X', 'Y', 'Z', 'D'] });
			await expect.poll(row).toBe('A | Y Z D');
			await frames(1);
			expect(document.activeElement).toBe(document.body);
		}
	);

	it("doesn't take the focus as it comes back after its button went with it", async () => {
		const { rerender } = await draw({ own: { overflow: 'menu' } }, '| C D E F');
		await focus(button().element());
		await rerender({ own: { overflow: 'wrap' } });
		await frames(2);
		(document.activeElement as HTMLElement).blur();
		await rerender({ own: { overflow: 'menu' } });
		await expect.poll(row).toBe('| C D E F');
		await frames(2);
		expect(document.activeElement).toBe(document.body);
	});

	it('leaves the focus alone where it goes before that is drawn', async () => {
		const { rerender, unmount } = await draw({ names: letters.slice(0, 3) }, 'A B C');
		await focus(link('A').element() as HTMLElement);
		const waiting: FrameRequestCallback[] = [];
		vi.spyOn(window, 'requestAnimationFrame').mockImplementation((run) => waiting.push(run));
		await rerender({ width: 300 });
		await expect.poll(row).toBe('| C');
		await unmount();
		await rerender({ own: { overflow: 'wrap' } });
		// Svelte logs a warning where they read something that changed after it was gone.
		for (const run of waiting) run(performance.now());
		expect(waiting).not.toEqual([]);
		expect(document.activeElement).toBe(document.body);
	});

	it('gives the last crumb the focus as its button goes', async () => {
		const names = letters.slice(0, 4);
		const { rerender } = await draw({ names, width: 300 }, '| D');
		await focus(button().element());
		await rerender({ width: 1000 });
		await expect.poll(row).toBe('A B C D');
		await expect.element(link('D')).toHaveFocus();
	});

	it('keeps the focus as the crumb there that has it goes back to the row', async () => {
		const { rerender } = await draw({ width: 300 }, '| F');
		await openMenu();
		await focus(menu()!.querySelectorAll('a')[3]);
		await rerender({ width: 1000 });
		await expect.poll(row).toBe('| C D E F');
		expect(inMenu()).toBe('A B');
		await expect.poll(() => document.activeElement).toBe(menu()!.querySelector('a'));
		await focus(menu()!.querySelectorAll('a')[1]);
		await rerender({ width: 300 });
		await expect.poll(inMenu).toBe('A B C D E');
		expect(textsOf([document.activeElement!])).toEqual(['B']);
	});

	it('leaves the focus alone where it is elsewhere', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await focus(link('after').element());
		await rerender({ width: 300 });
		await expect.poll(row).toBe('| F');
		await rerender({ width: 1000, names: letters.slice(0, 2) });
		await expect.poll(row).toBe('A B');
		await expect.element(link('after')).toHaveFocus();
	});

	it('leaves the focus where the page puts it meanwhile', async () => {
		const { rerender } = await draw({}, '| C D E F');
		await focus(link('D').element());
		const { promise: moved, resolve } = Promise.withResolvers<void>();
		const collapsing = new MutationObserver(() => {
			(link('after').element() as HTMLElement).focus();
			resolve();
		});
		collapsing.observe(nav(), { subtree: true, attributeFilter: ['data-collapsed'] });
		await rerender({ width: 300 });
		await moved;
		collapsing.disconnect();
		await frames(2);
		expect(row()).toBe('| F');
		await expect.element(link('after')).toHaveFocus();
	});

	it('hides the tooltip of its button while it is open', async () => {
		await draw({}, '| C D E F');
		const tooltip = nav().querySelector('[data-component="Tooltip"]')!;
		await focus(button().element());
		await expect.poll(() => tooltip.matches(':popover-open')).toBe(true);
		await userEvent.keyboard('{Enter}');
		await expect.poll(menu).not.toBeNull();
		await expect.poll(() => tooltip.matches(':popover-open')).toBe(false);
	});

	it('scrolls where it has more links than there is room for', async () => {
		await page.viewport(800, 400);
		const names = Array.from({ length: 40 }, (_, index) => `Folder ${index}`);
		await draw({ names }, `| ${names.slice(-4).join(' ')}`);
		await openMenu();
		const list = menu()!;
		await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThanOrEqual(400);
		expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
		await focus(list.querySelectorAll('a')[35]);
		const isInView = () => {
			const its = document.activeElement!.getBoundingClientRect();
			const { top, bottom } = list.getBoundingClientRect();
			return its.top >= top && its.bottom <= bottom + 1;
		};
		await expect.poll(isInView).toBe(true);
		// It keeps to the page as that changes.
		await page.viewport(800, 300);
		await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThanOrEqual(300);
		// But not where that would leave too little of it.
		await page.viewport(800, 120);
		await expect.poll(() => list.getBoundingClientRect().height).toBe(160);
	});

	it.each(['ltr', 'rtl'])('stays on a narrow page: %s', async (dir) => {
		await page.viewport(320, 600);
		document.documentElement.dir = dir;
		const own = { overflow: 'menu-with-root' } as const;
		const itemProps = (name: string) => ({
			style: `width: ${{ A: 130, long: 240 }[name] ?? 100}px`
		});
		const { rerender } = await draw({ own, width: 290, itemProps }, 'A | F');
		await openMenu();
		const edges = () => {
			const { left, right } = menu()!.getBoundingClientRect();
			return left >= 0 && right <= window.innerWidth;
		};
		await expect.poll(edges).toBe(true);
		await page.viewport(316, 600);
		await frames(2);
		expect(edges()).toBe(true);
		await rerender({ names: ['A', 'B', 'long', ...letters.slice(2)], width: 286 });
		await expect.poll(() => menu()!.getBoundingClientRect().width).toBeGreaterThan(200);
		expect(edges()).toBe(true);
		// It goes back to its button's edge once there is room for it.
		await page.viewport(800, 600);
		const side = dir === 'rtl' ? 'right' : 'left';
		await expect
			.poll(
				() =>
					menu()!.getBoundingClientRect()[side] - button().element().getBoundingClientRect()[side]
			)
			.toBeCloseTo(0, 0);
	});

	it('fades in', async () => {
		await draw({}, '| C D E F');
		await userEvent.click(button());
		const [fade] = menu()!.getAnimations();
		const frames = (fade.effect as KeyframeEffect).getKeyframes();
		expect(frames.map(({ opacity }) => opacity)).toEqual(['0', '1']);
	});

	it.runIf(server.browser === 'chromium')('has an outline in forced colors', async () => {
		const emulate = (value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] });
		await draw({}, '| C D E F');
		await openMenu();
		expect(getComputedStyle(menu()!).outlineStyle).toBe('none');
		await emulate('active');
		try {
			expect(getComputedStyle(menu()!).outline).toMatch(/^1px solid /);
		} finally {
			await emulate('');
		}
	});

	it('closes before a dialog around it on Escape', async () => {
		const onClose = vi.fn();
		await render(BreadcrumbsDialog, { names: letters, onClose });
		await expect.poll(row).toBe('| F');
		await openMenu();
		await userEvent.keyboard('{Escape}');
		await expect.poll(menu).toBeNull();
		expect(onClose).not.toHaveBeenCalled();
		await userEvent.keyboard('{Escape}');
		expect(onClose).toHaveBeenCalled();
	});
});

describe('Breadcrumbs from the server', () => {
	const ofServer = (index: number) => {
		const box = add('div');
		box.innerHTML = serverMarkup;
		const its = box.querySelectorAll('nav')[index];
		box.replaceChildren(its);
		return box;
	};
	const [asMenu, withRoot, few, four] = [1, 2, 3, 4];

	it('hydrates without changing the elements, and then fits its crumbs', async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const drawn = [...target.querySelectorAll('*')];
		const app = hydrate(BreadcrumbsServed, { target, props: { trails: Object.values(served) } });
		expect([...target.querySelectorAll('*')]).toEqual(drawn);
		const rows = () =>
			[...target.querySelectorAll('nav')].map((its) =>
				textsOf(
					[...its.querySelectorAll('ol > li > a')].filter((item) =>
						item.checkVisibility({ visibilityProperty: true })
					)
				).join(' ')
			);
		await expect
			.poll(rows)
			.toEqual([
				'Home Teams',
				'Design Reviews Open Today',
				'Home Reviews Open Today',
				'Home Teams',
				'Home Teams Design Reviews'
			]);
		await unmountApp(app);
	});

	it('shows only the last crumb of more than two on a narrow page before that', async () => {
		await page.viewport(400, 600);
		ofServer(asMenu);
		await expect.poll(row).toBe('| Today');
		cleanupAdded();
		ofServer(four);
		expect(row()).toBe('| Reviews');
		cleanupAdded();
		ofServer(few);
		expect(row()).toBe('Home Teams');
	});

	it('draws no crumbs outside it before that, and shows the last one', async () => {
		const box = ofServer(withRoot);
		box.style.width = '300px';
		const list = box.querySelector('ol')!;
		const edges = list.getBoundingClientRect();
		const last = link('Today').element().getBoundingClientRect();
		expect(getComputedStyle(list).overflow).toBe('hidden');
		expect(edges.right).toBeLessThanOrEqual(nav().getBoundingClientRect().right);
		await expect.poll(() => Math.round(last.right)).toBeLessThanOrEqual(Math.round(edges.right));
		expect(last.left).toBeGreaterThanOrEqual(edges.left);
	});

	it('shows every crumb that has the focus before that', async () => {
		const box = ofServer(withRoot);
		box.style.width = '300px';
		const edges = box.getBoundingClientRect();
		for (const its of box.querySelectorAll('a')) {
			await focus(its);
			const { left, right } = its.getBoundingClientRect();
			expect(left).toBeGreaterThanOrEqual(edges.left - 1);
			expect(right).toBeLessThanOrEqual(edges.right + 1);
		}
	});
});

function cleanupAdded() {
	for (const element of added.splice(1)) element.remove();
}

async function frames(count: number) {
	for (let frame = 0; frame < count; frame++) await new Promise(requestAnimationFrame);
}
