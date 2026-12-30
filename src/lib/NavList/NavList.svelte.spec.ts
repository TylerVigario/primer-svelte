// @primer/react 38.50.0's tests of NavList (packages/react/src/NavList/NavList.test.tsx), and what the port
// does beyond them. Its tests of a component as `as` and of a feature flag are left out, as those are. The
// comparison with what Primer draws is in NavListPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createRawSnippet, flushSync, hydrate, unmount as unmountApp } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { served, type NavEntry, type NavItemCase } from '../../testing/NavListMarkup.js';
import serverMarkup from '../../testing/NavList.server.txt?raw';
import { where } from '../../testing/where.svelte.js';
import { SearchIcon } from '../octicons/index.js';
import NavListCase from './NavListCase.test.svelte';
import NavListGroupExpand from './NavListGroupExpand.svelte';
import NavListGroupHeading from './NavListGroupHeading.svelte';
import NavListItem from './NavListItem.svelte';
import NavListSite from './NavListSite.test.svelte';
import NavListSubNav from './NavListSubNav.svelte';
import type { NavListGroupItem } from './types.js';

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
	where.path = '/';
	for (const element of added.splice(0)) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const draw = (
	items: NavEntry[],
	more: Omit<Parameters<typeof render<typeof NavListCase>>[1], 'items'> = {}
) => render(NavListCase, { items, ...more });

const link = (text: string, own?: Record<string, unknown>): NavItemCase => ({
	text,
	own: { href: '#', ...own }
});
const current = (text: string) => link(text, { 'aria-current': 'page' });
const section = (text: string, sub: NavItemCase[], own?: Record<string, unknown>) => ({
	text,
	own,
	sub
});

const named = (role: string, name: string) => page.getByRole(role, { name, exact: true });
const part = (name: string, root: ParentNode = document) =>
	root.querySelector<HTMLElement>(`[data-component="${name}"]`)!;
const row = (element: Element) => element.closest('li')!;

/** The sections of the page by what they are called: open, closed, or closed around the current item. */
const sections = () =>
	Object.fromEntries(
		[...document.querySelectorAll('button[aria-controls]')].map((button) => [
			part('ActionList.Item.Label', button).textContent,
			button.getAttribute('aria-expanded') === 'true'
				? 'open'
				: row(button).hasAttribute('data-active')
					? 'closed around the current item'
					: 'closed'
		])
	);

describe('NavList', () => {
	it('renders data-component attributes for NavList, NavList.Item, and NavList.SubNav', async () => {
		const { container } = await draw([link('Item 1'), section('Item 2', [link('Sub Item 1')])]);
		expect(container.querySelector('nav')).toHaveAttribute('data-component', 'NavList');
		await expect.element(named('link', 'Item 1')).toHaveAttribute('data-component', 'NavList.Item');
		await expect
			.element(named('button', 'Item 2'))
			.toHaveAttribute('data-component', 'NavList.Item');
		expect(part('NavList.SubNav').localName).toBe('ul');
		await userEvent.click(named('button', 'Item 2'));
		await expect
			.element(named('link', 'Sub Item 1'))
			.toHaveAttribute('data-component', 'NavList.Item');
	});

	it('supports TrailingAction', async () => {
		await draw([{ text: 'Item 1', action: { own: { label: 'Some trailing action' } } }]);
		await expect.element(named('button', 'Some trailing action')).toBeInTheDocument();
	});

	it('takes a class on the nav and on an item', async () => {
		await draw([link('Item', { class: 'its' })], { own: { class: 'mine' } });
		expect(part('NavList').className).toBe('mine');
		expect(row(named('link', 'Item').element()).classList).toContain('its');
	});
});

describe('NavList.Item', () => {
	it('preserves a focused link and its visual when a sibling status changes', async () => {
		const at = (status: string) => [
			{ ...link('First session'), leading: { text: 'Working' } },
			link(`Second session ${status}`)
		];
		const { rerender } = await draw(at('completed'));
		const first = named('link', 'First session').element() as HTMLElement;
		const visual = part('ActionList.LeadingVisual');
		first.focus();
		await rerender({ items: at('working') });
		expect(named('link', 'First session').element()).toBe(first);
		expect(part('ActionList.LeadingVisual')).toBe(visual);
		expect(document.activeElement).toBe(first);
		await expect.element(named('link', 'Second session working')).toBeInTheDocument();
	});

	it('renders a tooltip inside a link item when tooltipText is provided', async () => {
		await draw([link('Item 1', { tooltipText: 'Tooltip for item 1' }), link('Item 2')]);
		const first = named('link', 'Item 1').element();
		const tooltips = document.querySelectorAll('[data-component="Tooltip"]');
		expect(tooltips).toHaveLength(1);
		expect(first).toHaveAttribute('aria-describedby', tooltips[0].id);
		expect(tooltips[0]).toHaveTextContent('Tooltip for item 1');
		expect(row(tooltips[0])).toBe(row(first));
		expect(part('ActionList').children).toHaveLength(2);
	});

	it('renders a tooltip inside an expandable item when tooltipText is provided', async () => {
		await draw([
			section('Parent item', [link('Child item')], { tooltipText: 'Tooltip for parent item' })
		]);
		const button = named('button', 'Parent item').element();
		const tooltip = part('Tooltip');
		expect(button).toHaveAttribute('aria-describedby', tooltip.id);
		expect(tooltip).toHaveTextContent('Tooltip for parent item');
		expect(row(tooltip)).toBe(row(button));
	});

	it('passes aria-current prop to the underlying link', async () => {
		await draw([current('Home'), link('About'), link('Contact')]);
		await expect.element(named('link', 'Home')).toHaveAttribute('aria-current', 'page');
		await expect.element(named('link', 'About')).not.toHaveAttribute('aria-current');
	});
});

describe('NavList.Item with NavList.SubNav', () => {
	const nested = (...sub: NavItemCase[]) => [
		link('Item 1'),
		section('Item 2', sub, { href: '#', 'aria-current': 'page' }),
		link('Item 3')
	];
	const withSubNav = nested(link('Sub Item 1'), link('Sub Item 2'));
	const withCurrentSubNav = nested(current('Sub Item 1'), link('Sub Item 2'));

	it('renders as a button, which ignores href and aria-current', async () => {
		await draw(withSubNav);
		const button = named('button', 'Item 2').element();
		expect(button).not.toHaveAttribute('aria-current');
		expect(button).not.toHaveAttribute('href');
	});

	it('shows SubNav by default if SubNav contains the current item', async () => {
		await draw(withCurrentSubNav);
		await expect.element(named('list', 'Item 2')).toBeVisible();
		await userEvent.click(named('button', 'Item 2'));
		await expect.element(named('list', 'Item 2')).not.toBeInTheDocument();
	});

	it('hides SubNav by default if SubNav does not contain the current item', async () => {
		await draw(withSubNav);
		await expect.element(named('list', 'Item 2')).not.toBeInTheDocument();
	});

	it('toggles visibility of SubNav when clicked', async () => {
		await draw(withSubNav);
		await userEvent.click(named('button', 'Item 2'));
		await expect.element(named('list', 'Item 2')).toBeVisible();
		await userEvent.click(named('button', 'Item 2'));
		await expect.element(named('list', 'Item 2')).not.toBeInTheDocument();
	});

	it('logs guidance when SubNavs exceed 4 levels of nesting', async () => {
		const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw([
			section('One', [
				section('Two', [
					section('Three', [section('Four', [section('Five', [current('Too deep')])])])
				])
			])
		]);
		expect(spy).toHaveBeenCalledExactlyOnceWith(
			'Warning:',
			'NavList.SubNav only supports four levels of nesting. Consider flattening your navigation hierarchy or rethinking your information architecture.'
		);
		expect(document.querySelectorAll('[data-component="NavList.SubNav"]')).toHaveLength(4);
		expect(document.body).not.toHaveTextContent('Too deep');
	});

	describe('TrailingAction', () => {
		const withAction = [
			{
				...section('Item', [
					{ ...link('Sub Item 1'), action: { own: { label: 'Trailing Action for Sub Item 1' } } },
					link('Sub Item 2')
				]),
				action: { own: { label: 'This should not be rendered' } }
			}
		];

		it('does not render TrailingAction alongside SubNav, and says so', async () => {
			const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
			await draw(withAction);
			await expect.element(named('button', 'This should not be rendered')).not.toBeInTheDocument();
			expect(spy).toHaveBeenCalledExactlyOnceWith(
				'Warning:',
				'A NavList.Item with a NavList.SubNav can not have a NavList.TrailingAction, which is not drawn.'
			);
		});

		it('supports TrailingAction within an Item inside SubNav', async () => {
			vi.spyOn(console, 'warn').mockImplementation(() => {});
			await draw(withAction);
			await userEvent.click(named('button', 'Item'));
			await expect.element(named('link', 'Sub Item 1')).toBeVisible();
			await expect.element(named('button', 'Trailing Action for Sub Item 1')).toBeVisible();
		});
	});
});

describe('NavList.GroupExpand', () => {
	const more = (...numbers: number[]) => ({
		expand: numbers.map((number) => ({ text: `Item ${number}`, own: { href: `#item${number}` } })),
		own: { label: 'More' } as Record<string, unknown>
	});
	const withExpand = [link('Item 1'), link('Item 2'), more(3, 4)];
	const shown = () =>
		page
			.getByRole('link')
			.elements()
			.map((element) => element.textContent);

	it('renders button as child of <ul>, and hides its items by default', async () => {
		await draw(withExpand);
		const item = named('button', 'More').element().parentElement!;
		expect([item.localName, item.parentElement!.localName]).toEqual(['li', 'ul']);
		expect(shown()).toEqual(['Item 1', 'Item 2']);
	});

	it('shows its items when it is activated, with the focus on the first, and goes', async () => {
		await draw(withExpand);
		await userEvent.click(named('button', 'More'));
		await expect.element(named('link', 'Item 3')).toHaveFocus();
		expect(shown()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
		await expect.element(named('button', 'More')).not.toBeInTheDocument();
	});

	it('renders expand buttons for each group, within <ul>', async () => {
		await draw([
			{ own: { title: 'Group 1' }, group: [current('Item 1A'), more(1, 2)] },
			{
				own: { title: 'Group 2' },
				group: [link('Item 2A'), { ...more(3, 4), own: { label: 'Show' } }]
			}
		]);
		for (const [name, group] of [
			['More', 'Group 1'],
			['Show', 'Group 2']
		])
			expect(named('button', name).element().closest('ul')).toBe(named('list', group).element());
	});

	it('shows its items by pages', async () => {
		const items = more(3, 4, 5, 6, 7);
		await draw([{ ...items, own: { ...items.own, pages: 2 } }]);
		await userEvent.click(named('button', 'More'));
		await expect.element(named('link', 'Item 3')).toHaveFocus();
		expect(shown()).toEqual(['Item 3', 'Item 4', 'Item 5']);
		await userEvent.click(named('button', 'More'));
		await expect.element(named('link', 'Item 6')).toHaveFocus();
		expect(shown()).toEqual(['Item 3', 'Item 4', 'Item 5', 'Item 6', 'Item 7']);
		await expect.element(named('button', 'More')).not.toBeInTheDocument();
	});

	it('passes through as props to the link items', async () => {
		await draw([more(3, 4)]);
		await userEvent.click(named('button', 'More'));
		await expect.element(named('link', 'Item 3')).toHaveAttribute('href', '#item3');
		await expect.element(named('link', 'Item 4')).toHaveAttribute('href', '#item4');
	});
});

describe('NavList.Heading', () => {
	const settings = (own?: Record<string, unknown>) => ({ heading: { text: 'Settings', own } });
	const account = [{ own: { title: 'Account' }, group: [link('Profile')] }];
	const levels = () =>
		page
			.getByRole('heading')
			.elements()
			.map((heading) => `${heading.localName} ${heading.textContent}`);

	it('is an h2 by default, and what `as` says', async () => {
		const { rerender } = await draw([link('Item 1')], settings());
		expect(levels()).toEqual(['h2 Settings']);
		await rerender(settings({ as: 'h3' }));
		expect(levels()).toEqual(['h3 Settings']);
	});

	it('labels the nav landmark with the heading', async () => {
		await draw([link('Item 1')], settings());
		await expect
			.element(named('navigation', 'Settings'))
			.toHaveAttribute('aria-labelledby', named('heading', 'Settings').element().id);
	});

	it('does not override a consumer-supplied aria-label', async () => {
		await draw([link('Item 1')], { ...settings(), own: { 'aria-label': 'Custom label' } });
		await expect
			.element(named('navigation', 'Custom label'))
			.not.toHaveAttribute('aria-labelledby');
	});

	it('has the headings of groups one level below it, or h3 without one', async () => {
		const { rerender } = await draw(account);
		expect(levels()).toEqual(['h3 Account']);
		await rerender(settings());
		expect(levels()).toEqual(['h2 Settings', 'h3 Account']);
		await rerender(settings({ as: 'h3' }));
		expect(levels()).toEqual(['h3 Settings', 'h4 Account']);
		await rerender({ heading: undefined });
		expect(levels()).toEqual(['h3 Account']);
	});

	it('lets group headings override their computed level with `as`', async () => {
		await draw(
			[
				{ heading: { text: 'Account', own: { as: 'h4' } }, group: [link('Profile')] },
				{ heading: { text: 'Security' }, group: [link('Keys')] }
			],
			settings()
		);
		expect(levels()).toEqual(['h2 Settings', 'h4 Account', 'h3 Security']);
	});

	it('keeps a visually hidden heading in the accessibility tree', async () => {
		await draw([link('Item 1')], settings({ visuallyHidden: true }));
		const heading = named('heading', 'Settings').element();
		expect(heading.parentElement!.localName).toBe('nav');
		expect(heading.getBoundingClientRect().width).toBe(1);
		await expect.element(named('navigation', 'Settings')).toBeInTheDocument();
	});

	it('forwards standard HTML attributes to the heading element', async () => {
		await draw([link('Item 1')], settings({ title: 'Section navigation', 'data-x': 'x' }));
		const heading = named('heading', 'Settings').element();
		expect(heading).toHaveAttribute('title', 'Section navigation');
		expect(heading).toHaveAttribute('data-x', 'x');
	});
});

describe('NavList.Group', () => {
	const templates = [link('Featured'), link('Recent'), link('Mine')];

	it('renders the group heading outside of the nested list', async () => {
		await draw([
			{
				own: { 'data-x': 'group' },
				heading: { text: 'Project templates', own: { as: 'h2' } },
				group: templates
			}
		]);
		const group = document.querySelector('[data-x="group"]')!;
		const list = group.querySelector(':scope > ul')!;
		const heading = named('heading', 'Project templates').element();
		expect(list.children).toHaveLength(3);
		expect(heading.parentElement!.parentElement).toBe(group);
		expect(list).toHaveAttribute('aria-labelledby', heading.id);
	});

	it('prefers an explicit group heading over the title prop, with an id of its own', async () => {
		await draw([
			{
				own: { title: 'Overview' },
				heading: { text: 'Project templates', own: { id: 'templates' } },
				group: templates
			}
		]);
		expect(
			page
				.getByRole('heading')
				.elements()
				.map((heading) => heading.textContent)
		).toEqual(['Project templates']);
		await expect
			.element(named('list', 'Project templates'))
			.toHaveAttribute('aria-labelledby', 'templates');
	});

	it('has its heading in an item of the list where it is in no group', async () => {
		await render(NavListGroupHeading, {
			children: createRawSnippet(() => ({ render: () => '<span>Loose</span>' }))
		});
		expect(named('heading', 'Loose').element().parentElement!.localName).toBe('li');
	});

	it('renders a divider before the group, unless hideDivider is set', async () => {
		const group = (own: object) => [{ own: { title: 'Account', ...own }, group: templates }];
		const { rerender } = await draw(group({}));
		expect(part('ActionList.Divider')).not.toBeNull();
		await rerender({ items: group({ hideDivider: true }) });
		expect(part('ActionList.Divider')).toBeNull();
	});
});

describe("NavList, beyond Primer's tests", () => {
	const visit = (path: string) => {
		where.path = path;
		flushSync();
	};
	const site = (props: { open?: boolean; note?: string; drinks?: boolean } = {}) =>
		render(NavListSite, props);
	const told = () => document.querySelector('output')!.textContent;

	it('marks the item that is the current one, whatever the word for it', async () => {
		const words = ['page', 'step', 'location', 'date', 'time', 'true', true];
		const none = ['false', false, null, undefined];
		await draw([...words, ...none].map((word) => link(String(word), { 'aria-current': word })));
		expect(
			[...document.querySelectorAll('li')].map((item) => item.hasAttribute('data-active'))
		).toEqual([...words.map(() => true), ...none.map(() => false)]);
	});

	describe('a section', () => {
		it('controls its list and names it, also with an id of its own', async () => {
			await draw([section('Foods', [link('List')], { id: 'foods', defaultOpen: true })]);
			const button = named('button', 'Foods').element();
			const list = named('list', 'Foods').element();
			expect(button.id).toBe('foods');
			expect(button).toHaveAttribute('aria-controls', list.id);
			expect(list).toHaveAttribute('aria-labelledby', 'foods');
		});

		it('opens and closes with the keyboard, and keeps the focus', async () => {
			await draw([section('Foods', [link('List')])]);
			await userEvent.tab();
			await expect.element(named('button', 'Foods')).toHaveFocus();
			await userEvent.keyboard('{Enter}');
			expect(sections()).toEqual({ Foods: 'open' });
			await userEvent.keyboard(' ');
			expect(sections()).toEqual({ Foods: 'closed' });
			await expect.element(named('button', 'Foods')).toHaveFocus();
		});

		it('is not opened or closed by what is in it', async () => {
			const onclick = vi.fn((event: Event) => event.preventDefault());
			await draw([section('Foods', [link('List', { onclick })], { defaultOpen: true })]);
			await userEvent.click(named('link', 'List'));
			expect(onclick).toHaveBeenCalledOnce();
			expect(sections()).toEqual({ Foods: 'open' });
		});

		it('is marked as active only while it is closed around the current item', async () => {
			await draw([section('Foods', [current('List')]), section('Setup', [link('Site')])]);
			expect(sections()).toEqual({ Foods: 'open', Setup: 'closed' });
			expect(row(named('button', 'Foods').element())).not.toHaveAttribute('data-active');
			await userEvent.click(named('button', 'Foods'));
			expect(sections()).toEqual({ Foods: 'closed around the current item', Setup: 'closed' });
		});

		it('has the outline of an active item while it is closed around the current item, and its focus ring', async () => {
			await draw([current('Home'), section('Foods', [current('List')], { open: false })]);
			const outline = (element: Element) => {
				const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
				return `${outlineStyle} ${outlineWidth} ${outlineColor}`;
			};
			const [home, foods] = [named('link', 'Home').element(), named('button', 'Foods').element()];
			const transparent = 'solid 2px rgba(0, 0, 0, 0)';
			expect([outline(row(home)), outline(foods)]).toEqual([transparent, transparent]);
			await userEvent.keyboard('{F8}');
			(foods as HTMLElement).focus();
			expect(foods.matches(':focus-visible')).toBe(true);
			expect(outline(foods)).not.toBe(transparent);
		});

		it('passes its attributes and its handlers on to its button', async () => {
			const onclick = vi.fn();
			await draw([
				section('Foods', [link('List')], {
					class: 'mine',
					title: 'Mine',
					'data-x': 'x',
					'aria-label': 'All foods',
					onclick
				})
			]);
			const button = named('button', 'All foods').element();
			expect(button).toHaveAttribute('title', 'Mine');
			expect(button).toHaveAttribute('data-x', 'x');
			expect(row(button).classList).toContain('mine');
			await userEvent.click(button);
			expect(onclick).toHaveBeenCalledOnce();
			expect(sections()).toEqual({ Foods: 'open' });
		});

		it('is inactive with an inactiveText, and has nothing to open', async () => {
			await draw([section('Foods', [link('List')], { inactiveText: 'Not now', class: 'mine' })]);
			const item = part('ActionList.Item');
			expect(item).toHaveAttribute('data-inactive', 'true');
			expect(item.classList).toContain('mine');
			expect(document.querySelector('[aria-expanded]')).toBeNull();
			expect(part('NavList.SubNav')).toBeNull();
			await expect.element(named('button', 'Foods')).toHaveAccessibleDescription('Not now');
		});

		it('has its chevron beside a trailing visual, which is in its name', async () => {
			await draw([{ ...section('Foods', [link('List')]), trailing: { text: '12' } }]);
			const [visual, chevron] = document.querySelectorAll(
				'[data-component="ActionList.TrailingVisual"]'
			);
			expect(visual).toHaveTextContent('12');
			expect(chevron.querySelector('.octicon-chevron-down')).not.toBeNull();
			await expect.element(named('button', 'Foods 12')).toBeInTheDocument();
			const [first, second] = [visual, chevron].map((each) => each.getBoundingClientRect());
			expect(first.right).toBeLessThan(second.left);
			expect(second.right).toBeLessThanOrEqual(
				named('button', 'Foods 12').element().getBoundingClientRect().right
			);
		});

		it('turns its chevron over while it is open', async () => {
			await draw([section('Foods', [section('Drinks', [link('Tea')])], { defaultOpen: true })]);
			const turned = () =>
				[...document.querySelectorAll('.octicon-chevron-down')].map(
					(icon) => new DOMMatrix(getComputedStyle(icon).transform).d
				);
			expect(turned()).toEqual([-1, 1]);
			await userEvent.click(named('button', 'Drinks'));
			expect(turned()).toEqual([-1, -1]);
		});
	});

	describe('whether a section is open', () => {
		it('follows the clicks and the app, with bind:open', async () => {
			await site();
			expect(told()).toBe('');
			await userEvent.click(named('button', 'Foods'));
			expect(told()).toBe('true');
			await userEvent.click(named('button', "The app's"));
			expect(sections()).toMatchObject({ Foods: 'closed' });
			await userEvent.click(named('button', "The app's"));
			expect(sections()).toMatchObject({ Foods: 'open' });
			await userEvent.click(named('button', 'Foods'));
			expect(told()).toBe('false');
		});

		it('is told to the app where it starts open for its current item', async () => {
			visit('/foods');
			await site();
			expect(told()).toBe('true');
		});

		it('starts as the app says, also around the current item', async () => {
			visit('/tea');
			await site({ open: false });
			expect(sections()).toEqual({
				Foods: 'closed around the current item',
				Drinks: 'open',
				Setup: 'closed'
			});
			expect(told()).toBe('false');
		});

		it('is as the app has it, while open is not bound', async () => {
			const foods = (open?: boolean) => [section('Foods', [link('List')], { open })];
			const { rerender } = await draw(foods(true));
			expect(sections()).toEqual({ Foods: 'open' });
			await rerender({ items: foods(false) });
			expect(sections()).toEqual({ Foods: 'closed' });
			await rerender({ items: foods() });
			expect(sections()).toEqual({ Foods: 'closed' });
		});

		it('is as it starts once the app has opened it and says no more', async () => {
			const foods = (open?: boolean) => [section('Foods', [current('List')], { open })];
			const { rerender } = await draw(foods());
			await userEvent.click(named('button', 'Foods'));
			await rerender({ items: foods(true) });
			await rerender({ items: foods() });
			expect(sections()).toEqual({ Foods: 'open' });
		});

		it('stays as it was left when the app is drawn again', async () => {
			visit('/site');
			const { rerender } = await site();
			expect(sections()).toEqual({ Foods: 'closed', Drinks: 'closed', Setup: 'open' });
			await userEvent.click(named('button', 'Setup'));
			await userEvent.click(named('button', 'Foods'));
			const left = { Foods: 'open', Drinks: 'closed', Setup: 'closed around the current item' };
			expect(sections()).toEqual(left);
			await rerender({ note: 'again' });
			await expect.element(named('link', 'Home again')).toBeInTheDocument();
			expect(sections()).toEqual(left);
		});

		it('changes as another item comes to be the current one, by itself', async () => {
			await site();
			visit('/tea');
			expect(sections()).toEqual({ Foods: 'open', Drinks: 'open', Setup: 'closed' });
			expect(told()).toBe('true');
			await userEvent.click(named('button', 'Drinks'));
			await userEvent.click(named('button', 'Foods'));
			expect(sections()).toEqual({
				Foods: 'closed around the current item',
				Drinks: 'closed around the current item',
				Setup: 'closed'
			});
			// Another in the same section, which was closed.
			visit('/foods');
			expect(sections()).toEqual({ Foods: 'open', Drinks: 'closed', Setup: 'closed' });
			// One elsewhere leaves it open.
			visit('/site');
			expect(sections()).toEqual({ Foods: 'open', Drinks: 'closed', Setup: 'open' });
			visit('/');
			expect(sections()).toEqual({ Foods: 'open', Drinks: 'closed', Setup: 'open' });
		});

		it('is marked until none of the items in it is a current one', async () => {
			const foods = (...sub: NavItemCase[]) => [section('Foods', sub, { open: false })];
			const { rerender } = await draw(foods(current('List'), current('New')));
			await rerender({ items: foods(link('List'), current('New')) });
			expect(sections()).toEqual({ Foods: 'closed around the current item' });
			await rerender({ items: foods(link('List'), link('New')) });
			expect(sections()).toEqual({ Foods: 'closed' });
		});

		it('is not marked around an item that has gone', async () => {
			visit('/tea');
			const { rerender } = await site({ open: false });
			expect(sections()).toMatchObject({ Foods: 'closed around the current item' });
			await rerender({ drinks: false });
			expect(sections()).toEqual({ Foods: 'closed', Setup: 'closed' });
		});
	});

	describe('the items inside a section', () => {
		const starts = (...names: string[]) =>
			names.map((name) => {
				const item = row(page.getByText(name, { exact: true }).element());
				const text = part('ActionList.Item.Label', item).getBoundingClientRect();
				const box = part('ActionList').getBoundingClientRect();
				return Math.round(
					document.documentElement.dir === 'rtl' ? box.right - text.right : text.left - box.left
				);
			});
		const deep = [
			link('Zero'),
			section(
				'One',
				[
					link('In one'),
					section(
						'Two',
						[
							link('In two'),
							section(
								'Three',
								[
									link('In three'),
									section('Four', [link('In four')], { defaultOpen: true, style: 'color: red;' })
								],
								{ defaultOpen: true }
							)
						],
						{ defaultOpen: true }
					),
					link('Styled', { style: 'color: red;' })
				],
				{ defaultOpen: true }
			)
		];
		const names = ['Zero', 'One', 'In one', 'Styled', 'In two', 'In three', 'Four', 'In four'];

		it.each(['ltr', 'rtl'])('are set in by their level: %s', async (dir) => {
			document.documentElement.dir = dir;
			const { container } = await draw(deep);
			container.style.width = '320px';
			const [zero, ...rest] = starts(...names);
			expect(rest.map((start) => start - zero)).toEqual([0, 8, 8, 16, 24, 24, 32]);
			expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
		});

		it('warn where they are not in one', async () => {
			const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
			await render(NavListSubNav);
			expect(spy).toHaveBeenCalledExactlyOnceWith(
				'Warning:',
				'NavList.SubNav must be a child of a NavList.Item'
			);
		});

		it('warn where an item that has none is to be open', async () => {
			const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
			await render(NavListItem, { defaultOpen: true });
			expect(spy).toHaveBeenCalledExactlyOnceWith(
				'Warning:',
				'NavList.Item must have a NavList.SubNav to use defaultOpen.'
			);
		});
	});

	describe('its tooltips', () => {
		const isShown = () => part('Tooltip').matches(':popover-open');

		it.each([
			['a link', link('Foods', { tooltipText: 'A tip' })],
			['a section', section('Foods', [link('List')], { tooltipText: 'A tip' })]
		])('open for the keyboard and close with Escape: %s', async (_, item) => {
			await draw([item]);
			expect(isShown()).toBe(false);
			// Safari's Tab can pass over links.
			await userEvent.keyboard('{F8}');
			part('NavList.Item').focus();
			await expect.poll(isShown).toBe(true);
			await userEvent.keyboard('{Escape}');
			await expect.poll(isShown).toBe(false);
		});

		it('describe an item together with its description', async () => {
			await draw([
				{ ...link('Foods', { tooltipText: 'A tip' }), description: { text: 'All of them' } }
			]);
			await expect.element(named('link', 'Foods')).toHaveAccessibleDescription('All of them A tip');
		});

		it('leave a description that is cut short its title, in place of a tooltip of its own', async () => {
			const long = 'A description that is far too long for the item it is in';
			const { container } = await draw([
				{
					...section('Foods', [link('List')], { tooltipText: 'A tip' }),
					description: { text: long, own: { truncate: true } }
				}
			]);
			container.style.width = '200px';
			await expect.poll(() => part('ActionList.Description').title).toBe(long);
			expect(document.querySelectorAll('[data-component="Tooltip"]')).toHaveLength(1);
		});

		it('are of an id of their own where the item has one', async () => {
			await draw([link('Foods', { id: 'foods', tooltipText: 'A tip' })]);
			expect(part('Tooltip').id).toBe('foods--tooltip');
		});

		it('come and go with their text, and leave the item its focus', async () => {
			const foods = (tooltipText?: string) => [link('Foods', { tooltipText })];
			const { rerender } = await draw(foods());
			const item = named('link', 'Foods').element() as HTMLElement;
			item.focus();
			await rerender({ items: foods('A tip') });
			expect(item).toHaveAttribute('aria-describedby', part('Tooltip').id);
			await rerender({ items: foods() });
			expect(part('Tooltip')).toBeNull();
			expect(item).not.toHaveAttribute('aria-describedby');
			expect(document.activeElement).toBe(item);
		});
	});

	describe('its "Show more"', () => {
		const items = (count: number): NavListGroupItem[] =>
			Array.from({ length: count }, (_, index) => ({
				text: `Item ${index + 1}`,
				href: `#${index + 1}`
			}));
		const links = () => page.getByRole('link').elements();
		const focused = () => document.activeElement!.textContent;

		/** Presses it until it has gone. Returns how many items are shown after each press, and the focus. */
		async function pressAll() {
			const presses = [];
			for (let left = 20; left && named('button', 'Show more').query(); left--) {
				await userEvent.click(named('button', 'Show more'));
				presses.push([links().length, focused()]);
			}
			return presses;
		}

		it.each([
			[5, undefined, [[5, 'Item 1']]],
			[5, 1, [[5, 'Item 1']]],
			[
				7,
				3,
				[
					[3, 'Item 1'],
					[5, 'Item 4'],
					[7, 'Item 6']
				]
			],
			[
				10,
				4,
				[
					[3, 'Item 1'],
					[5, 'Item 4'],
					[8, 'Item 6'],
					[10, 'Item 9']
				]
			],
			[
				3,
				10,
				[
					[1, 'Item 1'],
					[2, 'Item 2'],
					[3, 'Item 3']
				]
			],
			[0, 3, []]
		])('focuses the first of what it shows: %i items, %s pages', async (count, pages, presses) => {
			await render(NavListGroupExpand, { items: items(count), pages });
			expect(await pressAll()).toEqual(presses);
		});

		it('focuses an item that is inactive, where it is the first', async () => {
			const [one, two] = items(2);
			await render(NavListGroupExpand, { items: [{ ...one, inactiveText: 'Not now' }, two] });
			await userEvent.click(named('button', 'Show more'));
			expect(row(document.activeElement!)).toBe(
				row(page.getByText('Item 1', { exact: true }).element())
			);
		});

		it('works with the keyboard', async () => {
			await render(NavListGroupExpand, { items: items(4), pages: 2 });
			await userEvent.tab();
			await userEvent.keyboard('{Enter}');
			expect(focused()).toBe('Item 1');
		});

		it('draws an icon or text after an item', async () => {
			const [one, two, three] = items(3);
			await render(NavListGroupExpand, {
				items: [
					{ ...one, trailingVisual: '12' },
					{ ...two, trailingVisual: SearchIcon, leadingVisual: SearchIcon },
					three
				]
			});
			await userEvent.click(named('button', 'Show more'));
			await expect.element(named('link', 'Item 1 12')).toBeInTheDocument();
			expect(links().map((item) => item.querySelectorAll('.octicon-search').length)).toEqual([
				0, 2, 0
			]);
		});

		it('draws an action of an item, which works', async () => {
			const onclick = vi.fn();
			const [one, two] = items(2);
			await render(NavListGroupExpand, {
				items: [
					{ ...one, trailingAction: { label: 'Pin', icon: SearchIcon, onclick } },
					{ ...two, trailingAction: { label: 'Remove', as: 'a', href: '#remove' } }
				]
			});
			await userEvent.click(named('button', 'Show more'));
			await userEvent.click(named('button', 'Pin'));
			expect(onclick).toHaveBeenCalledOnce();
			await expect.element(named('link', 'Remove')).toHaveAttribute('href', '#remove');
		});

		it('draws its items as renderItem says, and focuses the first', async () => {
			const renderItem = createRawSnippet<[NavListGroupItem]>((item) => ({
				render: () => `<li><a href="${item().href}">Mine: ${item().text}</a></li>`
			}));
			await render(NavListGroupExpand, { items: items(4), pages: 2, renderItem });
			await userEvent.click(named('button', 'Show more'));
			expect(focused()).toBe('Mine: Item 1');
			await userEvent.click(named('button', 'Show more'));
			expect(focused()).toBe('Mine: Item 3');
		});

		it('takes attributes of a button, and does what the app has it do too', async () => {
			const onclick = vi.fn();
			await render(NavListGroupExpand, { items: items(2), id: 'more', title: 'Mine', onclick });
			const button = named('button', 'Show more').element();
			expect(button.id).toBe('more');
			expect(button).toHaveAttribute('title', 'Mine');
			await userEvent.click(button);
			expect(onclick).toHaveBeenCalledOnce();
			expect(links()).toHaveLength(2);
		});

		it('shows what the app adds to it', async () => {
			const { rerender } = await render(NavListGroupExpand, { items: items(2) });
			await pressAll();
			await rerender({ items: items(3) });
			expect(links()).toHaveLength(3);
		});
	});

	it('is not taken for the list of a menu it is in', async () => {
		const afterSelect = vi.fn();
		await draw([{ ...link('Home'), action: { own: { label: 'Pin' } } }], {
			inside: { container: 'ActionMenu', afterSelect }
		});
		await expect.element(named('button', 'Pin')).toBeInTheDocument();
		await userEvent.click(named('link', 'Home'));
		expect(afterSelect).not.toHaveBeenCalled();
	});

	it('has an id of its own on its heading, which names the navigation', async () => {
		const { rerender } = await draw([link('Home')], {
			heading: { text: 'Main', own: { id: 'main' } }
		});
		await expect.element(named('navigation', 'Main')).toHaveAttribute('aria-labelledby', 'main');
		await rerender({ own: { 'aria-labelledby': 'other' } });
		expect(part('NavList')).toHaveAttribute('aria-labelledby', 'other');
	});

	it("takes over the server's markup", async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const nav = target.querySelector('nav');
		const app = hydrate(NavListCase, { target, props: served });
		flushSync();
		expect(target.querySelector('nav')).toBe(nav);
		expect(sections()).toEqual({ Foods: 'open', Drinks: 'open', Recipes: 'closed' });
		await userEvent.click(named('button', 'Foods'));
		expect(sections()).toMatchObject({ Foods: 'closed around the current item' });
		await userEvent.click(named('button', 'Show more'));
		await expect.element(named('link', 'One')).toHaveFocus();
		await unmountApp(app);
	});
});
