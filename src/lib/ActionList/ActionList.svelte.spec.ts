// @primer/react 38.50.0's tests of ActionList and its parts (packages/react/src/ActionList/*.test.tsx), and
// what the port does beyond them. Those of its refs are in ref.svelte.spec.ts, and the comparison with what
// Primer draws is in ActionListPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createRawSnippet, flushSync, hydrate, unmount as unmountApp } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	served,
	type Entry,
	type ItemCase,
	type ListCase
} from '../../testing/ActionListMarkup.js';
import serverMarkup from '../../testing/ActionList.server.txt?raw';
import ActionListCase from './ActionListCase.test.svelte';

const arrow = createRawSnippet(() => ({ render: () => '<b>→</b>' }));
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

const listbox = { role: 'listbox', 'aria-label': 'Select a project' };
const single = { ...listbox, selectionVariant: 'single' };
const inactiveText = 'Unavailable due to an outage';

const having = (own: Record<string, unknown>, ...items: ItemCase[]) =>
	items.map((item) => ({ ...item, own: { ...item.own, ...own } }));

const draw = (items: Entry[], own: Record<string, unknown> = {}, more: Partial<ListCase> = {}) =>
	render(ActionListCase, { items, own, ...more });

const named = (role: string, name: string) => page.getByRole(role, { name, exact: true });

const part = (name: string, root: ParentNode = document) =>
	root.querySelector<HTMLElement>(`[data-component="ActionList${name && `.${name}`}"]`)!;

const items = (root: ParentNode = document) => [
	...root.querySelectorAll<HTMLElement>('[data-component="ActionList.Item"]')
];

const label = (item: Element) =>
	item.querySelector('[data-component="ActionList.Item.Label"]')!.textContent;

const focused = () => {
	const item = document.activeElement!.closest('[data-component="ActionList.Item"]');
	return item ? label(item) : document.activeElement!.textContent;
};

async function press(...keys: string[]) {
	const reached = [];
	for (const key of keys) {
		await userEvent.keyboard(`{${key}}`);
		reached.push(focused());
	}
	return reached;
}

const simple: Entry[] = [
	{ text: 'New file' },
	{ divider: {} },
	{ text: 'Copy link' },
	{ text: 'Edit file' },
	{ text: 'Delete file', own: { variant: 'danger' } },
	{
		text: 'Link Item',
		link: true,
		own: { href: '//github.com', title: 'anchor', 'aria-keyshortcuts': 'd' }
	},
	{ text: 'Inactive item', own: { inactiveText } },
	{ text: 'Loading and inactive item', own: { inactiveText, loading: true } }
];

const projects: ItemCase[] = [
	{ text: 'Primer Backlog' },
	{ text: 'Primer React' },
	{ text: 'Disabled Project', own: { disabled: true } },
	{ text: 'Inactive Project', own: { inactiveText } },
	{ text: 'Loading Project', own: { loading: true } },
	{
		text: 'Inactive and Loading Project',
		own: { loading: true, inactiveText: 'Unavailable, but loading still passed' }
	}
];

/** A listbox that selects the item its `onSelect` is called for. */
async function drawSelectable() {
	const at = (selected: number): ListCase => ({
		own: { ...single, showDividers: true },
		items: projects.map((project, index) => ({
			...project,
			own: {
				...project.own,
				selected: index === selected,
				onSelect: () => void rerender(at(index))
			}
		}))
	});
	const { rerender } = await render(ActionListCase, at(0));
	const options = page.getByRole('option').all();
	const selected = () =>
		options.findIndex((option) => option.element().getAttribute('aria-selected') === 'true');
	return { options, selected };
}

describe('ActionList', () => {
	it('should warn when selected is provided without a selectionVariant on parent', async () => {
		const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw([{ text: 'Primer React', own: { role: 'option', selected: true } }], listbox);
		expect(spy).toHaveBeenCalledWith(
			'Warning:',
			'For Item to be selected, ActionList or ActionList.Group should have a selectionVariant defined.'
		);
	});

	const options = having(
		{ role: 'option' },
		{ text: 'Option 1' },
		{ text: 'Option 2' },
		{ text: 'Option 3', own: { disabled: true } },
		{ text: 'Option 4' },
		{ text: 'Option 5', own: { inactiveText } }
	);

	it('should be navigatable with arrow keys for certain roles', async () => {
		await draw(options, listbox);
		expect(await press('Tab', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown')).toEqual([
			'Option 1',
			'Option 2',
			'Option 3',
			'Option 4',
			'Option 5'
		]);
		const inactive = named('option', 'Option 5');
		await expect.element(inactive).toHaveFocus();
		await expect.element(inactive).toHaveAccessibleDescription(inactiveText);
		expect(await press('ArrowUp')).toEqual(['Option 4']);
	});

	it('should not be navigatable with arrow keys if `disableFocusZone` is true', async () => {
		await draw(options, { ...listbox, disableFocusZone: true });
		expect(await press('Tab', 'ArrowDown')).toEqual(['Option 1', 'Option 1']);
		expect(items().map((item) => item.tabIndex)).toEqual([0, 0, 0, 0, 0]);
	});

	it('list and its sub-components support classname', async () => {
		const its = (name: string) => ({ own: { class: name } });
		await draw(
			[
				{
					text: 'Item',
					...its('item'),
					action: { own: { label: 'action', class: 'trailing_action' } }
				},
				{ divider: { class: 'divider' } },
				{ text: 'Link Item', link: true, own: { class: 'link', href: '//github.com' } },
				{
					...its('group'),
					heading: { text: 'Group Heading', own: { as: 'h2', class: 'group_heading' } },
					group: [
						{
							...its('item'),
							leading: { text: 'Leading Visual', ...its('leading') },
							trailing: { text: 'Trailing Visual', ...its('trailing') },
							description: { text: 'Description', ...its('description') }
						}
					]
				}
			],
			{ class: 'list' },
			{ heading: { text: 'Heading', own: { as: 'h2', class: 'heading' } } }
		);
		const drawn = {
			list: 'ActionList',
			heading: 'ActionListHeader',
			item: 'ActionListItem',
			trailing_action: 'TrailingAction',
			divider: 'Divider',
			link: 'ActionListItem',
			group: 'Group',
			group_heading: 'GroupHeading',
			leading: 'LeadingVisual',
			trailing: 'TrailingVisual',
			description: 'Description'
		};
		for (const [given, own] of Object.entries(drawn))
			expect(document.querySelector(`.${given}.${own}`), given).not.toBeNull();
	});

	const cut = [
		{
			text: 'Option 1',
			description: { text: 'Simple string description', own: { truncate: true } }
		},
		{ text: 'Option 2', description: { html: '<b>Complex</b> content', own: { truncate: true } } },
		{ text: 'Option 3', description: { html: '<b>Non-truncated</b> content' } }
	];

	it.each([
		['button', {}, ['', '', null]],
		['list', single, ['Simple string description', 'Complex content', null]]
	])('sets Description title for %s-semantics items', async (_, own, titles) => {
		const { container } = await draw(cut, own);
		const descriptions = container.querySelectorAll('[data-component="ActionList.Description"]');
		expect([...descriptions].map((element) => element.getAttribute('title'))).toEqual(titles);
	});

	it.each(['inline', 'block'])(
		'references %s description via aria-describedby',
		async (variant) => {
			await draw(
				[{ text: 'Item label', description: { text: 'Description', own: { variant } } }],
				single
			);
			const { id } = part('Description');
			expect(id).not.toBe('');
			expect(items()[0].getAttribute('aria-describedby')).toBe(id);
			expect(items()[0].getAttribute('aria-labelledby')).not.toContain(id);
		}
	);

	it('should support size prop on Item and LinkItem', async () => {
		const { container } = await draw([
			{ text: 'Small Item', own: { size: 'small' } },
			...['large', 'medium', 'small', undefined].map((size) => ({
				text: 'Link Item',
				link: true,
				own: { href: '//github.com', size }
			}))
		]);
		const sizes = [...container.querySelectorAll<HTMLElement>('button, a')].map(
			(element) => element.dataset.size
		);
		expect(sizes).toEqual(['small', 'large', 'medium', 'small', 'medium']);
	});

	it('renders each part with its data-component attribute', async () => {
		const { container } = await draw(
			[
				{
					text: 'Item',
					own: { selected: true },
					leading: {},
					description: { text: 'Description' },
					trailing: {},
					action: { own: { label: 'Action' } }
				},
				{ divider: {} },
				{ heading: { text: 'Group', own: { as: 'h3' } }, group: [{ text: 'Item' }] }
			],
			{ selectionVariant: 'single' },
			{ heading: { text: 'Heading', own: { as: 'h2' } } }
		);
		const drawn = [...container.querySelectorAll<HTMLElement>('[data-component]')].map(
			(element) => element.dataset.component
		);
		expect(drawn).toEqual(
			expect.arrayContaining([
				'ActionList',
				'ActionList.Item',
				'ActionList.Item.Label',
				'ActionList.Item--DividerContainer',
				'ActionList.Group',
				'GroupHeadingWrap',
				'ActionList.Divider',
				'ActionList.Description',
				'ActionList.LeadingVisual',
				'ActionList.TrailingVisual',
				'ActionList.Selection',
				'ActionList.Heading',
				'ActionList.TrailingAction'
			])
		);
	});
});

describe('ActionList.Item', () => {
	it('should have aria-keyshortcuts applied to the correct element', async () => {
		const { container } = await draw(simple);
		const link = container.querySelector('a')!;
		expect(link.getAttribute('aria-keyshortcuts')).toBe('d');
		expect(link.parentElement!.hasAttribute('aria-keyshortcuts')).toBe(false);
	});

	it('should fire onSelect on click and keypress', async () => {
		const { options, selected } = await drawSelectable();
		expect(selected()).toBe(0);
		await userEvent.click(options[1]);
		expect(selected()).toBe(1);
		(options[0].element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');
		expect(selected()).toBe(0);
		(options[1].element() as HTMLElement).focus();
		await userEvent.keyboard(' ');
		expect(selected()).toBe(1);
	});

	it.each([
		['disabled', 2],
		['inactive', 3],
		['loading', 4]
	])('should skip onSelect on %s items', async (_, index) => {
		const { options, selected } = await drawSelectable();
		const option = options[index].element() as HTMLElement;
		option.click();
		flushSync();
		expect(selected()).toBe(0);
		option.focus();
		await userEvent.keyboard('{Enter}');
		await userEvent.keyboard(' ');
		expect(selected()).toBe(0);
	});

	it('should not crash when clicking an item without an onSelect', async () => {
		await draw([{ text: 'Primer React', own: { role: 'option' } }], listbox);
		const option = page.getByRole('option');
		await userEvent.click(option);
		await expect.element(option).toHaveFocus();
		await userEvent.keyboard('{Enter}');
		await expect.element(option).toBeInTheDocument();
	});

	it('should focus the button around the alert icon when tabbing to an inactive item', async () => {
		await draw(simple);
		await press(...Array.from({ length: 6 }, () => 'Tab'));
		const inactive = named('button', 'Inactive item');
		await expect.element(inactive).toHaveFocus();
		await expect.element(inactive).toHaveAccessibleDescription(inactiveText);
		await press('Tab');
		// It is inactive, though it loads too.
		const both = named('button', 'Loading and inactive item');
		await expect.element(both).toHaveFocus();
		await expect.element(both).toHaveAccessibleDescription(inactiveText);
	});

	it.each([3, 5])('should focus an inactive item **in a listbox**: %i', async (index) => {
		await drawSelectable();
		await press('Tab', ...Array.from({ length: index }, () => 'ArrowDown'));
		const { text, own } = projects[index];
		const option = named('option', text!);
		await expect.element(option).toHaveFocus();
		await expect.element(option).toHaveAccessibleDescription(own!.inactiveText as string);
	});

	it('should render ActionList.Item as button', async () => {
		await draw([{ text: 'Item 1', own: { disabled: true } }, { text: 'Item 2' }]);
		const [button] = page.getByRole('button').elements();
		expect(button.textContent).toBe('Item 1');
		expect(button.getAttribute('aria-disabled')).toBe('true');
		expect(items().map((item) => item.localName)).toEqual(['li', 'li']);
	});

	it('should not render buttons when role is specified', async () => {
		const roles = ['option', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab'];
		await draw([
			...roles.map((role): ItemCase => ({ text: role, own: { role } })),
			{ text: 'Item 5' }
		]);
		for (const role of roles) {
			const item = page.getByRole(role).element() as HTMLElement;
			expect([item.localName, item.textContent, item.tabIndex]).toEqual(['li', role, 0]);
		}
		const button = page.getByRole('button').element();
		expect(button.parentElement!.localName).toBe('li');
		expect(button.textContent).toBe('Item 5');
	});

	it.each([
		['listbox', 'option'],
		['tablist', 'tab']
	])('gives the items of a %s their role', async (role, itsItems) => {
		await draw([{ text: 'Item 1' }, { text: 'Item 2' }], { role, selectionVariant: 'single' });
		expect(items().map((item) => item.role)).toEqual([itsItems, itsItems]);
	});

	it.each([
		['button', {}],
		['option', single]
	])('should add `aria-describedby` to items with a description: %s', async (role, own) => {
		await draw(
			[{ text: 'Item, ', description: { text: 'Description', own: { variant: 'block' } } }],
			own
		);
		const item = page.getByRole(role);
		await expect.element(item).toHaveTextContent('Item, Description');
		await expect.element(item).toHaveAccessibleDescription('Description');
	});

	it('should only trigger a key event once', async () => {
		const onSelect = vi.fn();
		await draw([{ text: 'Item 1', own: { onSelect } }]);
		(page.getByRole('button').element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');
		expect(onSelect).toHaveBeenCalledTimes(1);
		await userEvent.keyboard(' ');
		expect(onSelect).toHaveBeenCalledTimes(2);
	});

	it.each([
		['trailing', undefined],
		['leading', {}]
	])('renders the inactive wrap in place of the %s visual', async (position, leading) => {
		const { container } = await draw([{ text: 'Item', leading, own: { inactiveText } }]);
		const wrap = container.querySelector<HTMLElement>('.InactiveButtonWrap');
		expect(wrap!.dataset.position).toBe(position);
	});
});

describe('ActionList.TrailingAction', () => {
	const having = (own: Record<string, unknown>, icon = true): ItemCase => ({
		text: 'Item 1',
		action: { icon, own: { label: 'Action', ...own } }
	});

	it('should render the trailing action as a button (default)', async () => {
		await draw([having({ 'data-testid': 'trailing-action' })]);
		const action = page.getByTestId('trailing-action');
		expect(action.element().localName).toBe('button');
		await expect.element(action).toHaveAccessibleName('Action');
	});

	it('should render the trailing action as a link', async () => {
		await draw([having({ as: 'a', href: '#' })]);
		await expect.element(named('link', 'Action')).toHaveAttribute('href', '#');
	});

	it('should do action when trailing action is clicked', async () => {
		const onclick = vi.fn();
		const onSelect = vi.fn();
		await draw([{ ...having({ onclick }), own: { onSelect } }]);
		await userEvent.click(named('button', 'Action'));
		expect(onclick).toHaveBeenCalledTimes(1);
		expect(onSelect).not.toHaveBeenCalled();
	});

	it('should focus the trailing action', async () => {
		await draw([having({})]);
		await press('Tab');
		await expect.element(named('button', 'Item 1')).toHaveFocus();
		await press('Tab');
		await expect.element(named('button', 'Action')).toHaveFocus();
	});

	it.each([
		['in an item', {}, {}, 'true', undefined],
		['that loads', { loading: true }, {}, 'true', 'true'],
		['in an inactive item', { loading: true }, { inactiveText }, undefined, undefined],
		['in an item that loads', { loading: true }, { loading: true }, undefined, undefined]
	])('tells the item of an action %s', async (_, its, own, has, isLoading) => {
		await draw([{ ...having(its, false), own }]);
		const [{ dataset }] = items();
		expect([dataset.hasTrailingAction, dataset.trailingActionLoading]).toEqual([has, isLoading]);
		expect(part('TrailingAction') !== null).toBe(has === 'true');
	});

	it('tells the item as it starts and stops loading', async () => {
		const { rerender } = await draw([having({ loading: false }, false)]);
		const isLoading = () => items()[0].dataset.trailingActionLoading;
		expect(isLoading()).toBeUndefined();
		await rerender({ items: [having({ loading: true }, false)] });
		expect(isLoading()).toBe('true');
		await rerender({ items: [having({ loading: false }, false)] });
		expect(isLoading()).toBeUndefined();
	});

	it('sets data-has-label on the text Button variant', async () => {
		await draw([having({}, false), having({})]);
		const buttons = [...document.querySelectorAll<HTMLElement>('.TrailingActionButton')];
		expect(buttons.map((button) => button.dataset.hasLabel)).toEqual(['true', undefined]);
	});

	it.each(['ActionMenu', 'SelectPanel', 'FilteredActionList'] as const)(
		'has no place in a %s',
		async (container) => {
			const drawing = render(ActionListCase, { items: [having({})], inside: { container } });
			await expect(drawing).rejects.toThrow('ActionList.TrailingAction can not be used');
		}
	);
});

describe('ActionList.LinkItem', () => {
	const link = (text: string, own: Record<string, unknown> = {}): ItemCase => ({
		text,
		link: true,
		own: { href: '#home', ...own }
	});
	const first = () => document.querySelector<HTMLElement>('.ActionListContent')!;

	it('updates link props and handlers without replacing the link', async () => {
		const [original, updated] = [vi.fn(), vi.fn()];
		const { rerender } = await draw([link('Home', { onclick: original })]);
		const drawn = named('link', 'Home').element() as HTMLElement;
		await userEvent.click(drawn);
		await rerender({ items: [link('Docs', { href: '#docs', onclick: updated })] });
		expect(named('link', 'Docs').element()).toBe(drawn);
		expect(drawn.getAttribute('href')).toBe('#docs');
		expect(document.activeElement).toBe(drawn);
		await userEvent.click(drawn);
		expect(original).toHaveBeenCalledTimes(1);
		expect(updated).toHaveBeenCalledTimes(1);
	});

	it('calls the item handler before the consumer click handler', async () => {
		const calls: string[] = [];
		await render(ActionListCase, {
			items: [link('Home', { onclick: () => calls.push('consumer') })],
			inside: { afterSelect: () => calls.push('item') }
		});
		await userEvent.click(named('link', 'Home'));
		expect(calls).toEqual(['item', 'consumer']);
	});

	it('updates inactive state and restores an active link', async () => {
		const onclick = vi.fn();
		const { rerender } = await draw([link('Home', { onclick })]);
		await rerender({ items: [link('Home', { onclick, inactiveText })] });
		expect(page.getByRole('link').elements()).toHaveLength(0);
		await expect.element(page.getByText(inactiveText, { exact: true })).toBeInTheDocument();
		await userEvent.click(page.getByText('Home', { exact: true }));
		expect(onclick).not.toHaveBeenCalled();
		await rerender({ items: [link('Home', { onclick })] });
		await userEvent.click(named('link', 'Home'));
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('renders anchor attributes', async () => {
		const own = { href: '/docs', download: 'file.txt', hreflang: 'en', title: 'Docs' };
		await draw([link('Docs', own)]);
		expect(first().localName).toBe('a');
		for (const [name, value] of Object.entries(own)) expect(first().getAttribute(name)).toBe(value);
	});

	it('leaves the keys to the browser outside of a menu', async () => {
		const onclick = vi.fn();
		await draw([
			link('Home', { onclick }),
			link('Log out', { as: 'button', href: undefined, onclick })
		]);
		(named('link', 'Home').element() as HTMLElement).focus();
		await userEvent.keyboard(' ');
		expect(onclick).not.toHaveBeenCalled();
		(named('button', 'Log out').element() as HTMLElement).focus();
		await userEvent.keyboard(' ');
		await userEvent.keyboard('{Enter}');
		expect(onclick).toHaveBeenCalledTimes(2);
	});

	it('draws the element `as` names, with its own attributes', async () => {
		await draw([link('Docs', { as: 'button', href: undefined, disabled: true, inline: true })]);
		expect(first().localName).toBe('button');
		expect(first().matches(':disabled')).toBe(true);
		expect(first().hasAttribute('aria-disabled')).toBe(false);
		expect(first().dataset.inline).toBe('true');
	});

	it('has a role of its own on the link alone', async () => {
		await draw([link('Docs', { role: 'button' })]);
		expect([first().role, items()[0].role]).toEqual(['button', null]);
	});

	it.each([
		['menu', 'menuitem'],
		['listbox', 'option']
	])('is an item of a %s', async (role, itsItems) => {
		await draw([link('Docs')], { role });
		expect([first().role, items()[0].role]).toEqual([itsItems, 'none']);
	});
});

describe('ActionList.Group', () => {
	const heading = (own: Record<string, unknown> = {}) => ({ text: 'Group Heading', own });
	const group = [{ text: 'Item' }];
	const list = () => part('Group').querySelector('ul')!;
	const title = () => page.getByText('Group Heading', { exact: true }).element();

	it('should throw an error when ActionList.GroupHeading has an `as` prop in a menu', async () => {
		const drawing = draw([{ heading: heading({ as: 'h2' }), group }], { role: 'menu' });
		await expect(drawing).rejects.toThrow(
			'Looks like you are trying to set a heading level to a menu role.'
		);
	});

	it('should throw an error if ActionList.GroupHeading has no `as` prop in a list', async () => {
		await expect(draw([{ heading: heading(), group }])).rejects.toThrow(
			'You are setting a heading for a list, that requires a heading level.'
		);
	});

	it('should render the ActionList.GroupHeading component with the given heading level', async () => {
		await draw([{ heading: heading({ as: 'h2' }), group }]);
		await expect
			.element(page.getByRole('heading', { level: 2 }))
			.toHaveTextContent('Group Heading');
		expect(list().getAttribute('aria-labelledby')).toBe(title().id);
	});

	it('should render the ActionList.GroupHeading component as a span in a listbox', async () => {
		await draw([{ heading: heading(), group }], listbox);
		expect(title().localName).toBe('span');
		const wrapper = title().parentElement!;
		expect([wrapper.role, wrapper.ariaHidden]).toEqual(['presentation', 'true']);
	});

	it('should label the list with aria-label if it is specified', async () => {
		await draw([{ own: { 'aria-label': 'Animals' }, group }]);
		expect(list().getAttribute('aria-label')).toBe('Animals');
	});
});

describe('ActionList.Heading', () => {
	const drawWith = (own: Record<string, unknown> = {}, given: Record<string, unknown> = {}) =>
		draw([{ text: 'Item' }], given, { heading: { text: 'Heading', own: { as: 'h1', ...own } } });
	const heading = () => page.getByRole('heading', { level: 1 }).element();

	it('should render the ActionList.Heading component with the given heading level', async () => {
		await drawWith();
		expect(heading().textContent).toBe('Heading');
		expect(heading().parentElement!.localName).not.toBe('span');
		expect(heading().classList.contains('InternalVisuallyHidden')).toBe(false);
		expect(heading().getBoundingClientRect().height).toBeGreaterThan(1);
	});

	it('should hide the heading when visuallyHidden is set', async () => {
		await drawWith({ visuallyHidden: true });
		expect(heading().classList.contains('InternalVisuallyHidden')).toBe(true);
		const { width, height } = heading().getBoundingClientRect();
		expect([width, height]).toEqual([1, 1]);
	});

	it('should label the action list with the heading id', async () => {
		await drawWith();
		await expect.element(named('list', 'Heading')).toBeInTheDocument();
		expect(part('').getAttribute('aria-labelledby')).toBe(heading().id);
	});

	it('should throw an error when ActionList.Heading is used within ActionMenu context', async () => {
		const drawing = render(ActionListCase, {
			items: [{ text: 'Item' }],
			heading: { text: 'Heading', own: { as: 'h1' } },
			inside: { container: 'ActionMenu' }
		});
		await expect(drawing).rejects.toThrow(
			"ActionList.Heading shouldn't be used within an ActionMenu container."
		);
	});
});

describe("ActionList, beyond Primer's tests", () => {
	const one: ItemCase = { text: 'One' };
	const two: ItemCase = { text: 'Two' };
	const both = [one, two];

	describe('its items', () => {
		it.each([undefined, 'list'])('are buttons where its role is %s', async (role) => {
			const onSelect = vi.fn();
			const action = { own: { label: 'Pin' } };
			await draw([{ ...one, action, own: { onSelect } }], { role });
			await expect.element(named('button', 'One')).toBeInTheDocument();
			await userEvent.click(named('button', 'Pin'));
			expect(onSelect).not.toHaveBeenCalled();
			await userEvent.click(named('button', 'One'));
			expect(onSelect).toHaveBeenCalledTimes(1);
		});

		it.each([
			['menu', undefined, 'menuitem', null],
			['menu', 'single', 'menuitemradio', 'false'],
			['menu', 'radio', 'menuitemradio', 'false'],
			['menu', 'multiple', 'menuitemcheckbox', 'false'],
			['listbox', undefined, 'option', null],
			['listbox', 'single', 'option', 'false'],
			['listbox', 'radio', 'option', 'false'],
			['listbox', 'multiple', 'option', 'false']
		])(
			'have the role and state of those of a %s with a selectionVariant of %s',
			async (role, selectionVariant, itsItems, state) => {
				const { rerender } = await draw(both, { role, selectionVariant });
				const attribute = role === 'menu' ? 'aria-checked' : 'aria-selected';
				const states = () => items().map((item) => item.getAttribute(attribute));
				expect(items().map((item) => item.role)).toEqual([itsItems, itsItems]);
				expect(states()).toEqual([state, state]);
				if (!state) return;
				await rerender({ items: [one, ...having({ selected: true }, two)] });
				expect(states()).toEqual(['false', 'true']);
			}
		);

		it('have the roles of a menu inside an ActionMenu', async () => {
			await render(ActionListCase, {
				items: both,
				own: { selectionVariant: 'radio' },
				inside: { container: 'ActionMenu', listRole: 'menu', listLabelledBy: 'button' }
			});
			expect(part('').role).toBe('menu');
			expect(part('').getAttribute('aria-labelledby')).toBe('button');
			expect(items().map((item) => [item.role, item.ariaChecked])).toEqual([
				['menuitemradio', 'false'],
				['menuitemradio', 'false']
			]);
		});

		it('are selected as the component around them has it, unless the list says', async () => {
			const inside = { listRole: 'menu' as const, selectionVariant: 'multiple' as const };
			await render(ActionListCase, { items: [one], inside });
			expect(items()[0].role).toBe('menuitemcheckbox');
			cleanup();
			await render(ActionListCase, { items: [one], inside, own: { selectionVariant: 'single' } });
			expect(items()[0].role).toBe('menuitemradio');
		});

		it('are not selected in a group whose selectionVariant is false', async () => {
			const group = { own: { selectionVariant: false }, group: [two] };
			await draw([one, group], { role: 'menu', selectionVariant: 'multiple' });
			expect(items().map((item) => [item.role, item.ariaChecked])).toEqual([
				['menuitemcheckbox', 'false'],
				['menuitem', null]
			]);
			expect(items()[1].querySelector('[data-component="ActionList.Selection"]')).toBeNull();
		});

		it('say whether they are selected as the component around them asks', async () => {
			await render(ActionListCase, {
				items: having({ selected: true }, one),
				own: single,
				inside: { selectionAttribute: 'aria-checked' }
			});
			expect([items()[0].ariaChecked, items()[0].ariaSelected]).toEqual(['true', null]);
		});

		it('say whether they are selected in a tree', async () => {
			const tree = { role: 'tree', selectionVariant: 'multiple' };
			await draw(having({ role: 'treeitem' }, ...having({ selected: true }, one), two), tree);
			expect(items().map((item) => item.ariaSelected)).toEqual(['true', 'false']);
		});

		it('have the visual of the component around them, unless they have one', async () => {
			await render(ActionListCase, {
				items: [one, { ...two, trailing: { text: 'mine' } }],
				inside: { defaultTrailingVisual: arrow }
			});
			expect(items().map((item) => item.textContent)).toEqual(['One→', 'Twomine']);
			await expect.element(named('button', 'One')).toBeInTheDocument();
		});
	});

	describe('a list that takes more than one', () => {
		const is = () => part('').ariaMultiSelectable;

		it.each([
			['listbox', 'multiple', 'true'],
			['tree', 'multiple', 'true'],
			['listbox', 'single', null],
			['menu', 'multiple', null],
			[undefined, 'multiple', null]
		])('says so in a %s with a selectionVariant of %s: %s', async (role, variant, expected) => {
			await draw([], { role, selectionVariant: variant });
			expect(is()).toBe(expected);
		});

		it('says what the app says of it', async () => {
			await draw([], { ...listbox, selectionVariant: 'multiple', 'aria-multiselectable': false });
			expect(is()).toBe('false');
		});
	});

	describe('a click or a key on an item', () => {
		const calls: string[] = [];
		const inside = { afterSelect: () => calls.push('after') };
		const own = {
			onclick: () => calls.push('click'),
			onkeypress: () => calls.push('key'),
			onSelect: () => calls.push('select')
		};
		const prevent = (name: string) => (event: Event) => {
			calls.push(name);
			event.preventDefault();
		};
		const called = () => calls.splice(0);

		it('calls the onclick of a button, then its onSelect', async () => {
			await render(ActionListCase, { items: having(own, one), inside });
			await userEvent.click(items()[0]);
			expect(called()).toEqual(['click', 'select', 'after']);
			await userEvent.keyboard('{Enter}');
			expect(called()).toEqual(['key', 'click', 'select', 'after']);
		});

		it('calls the onclick or the onkeypress of an option, then its onSelect', async () => {
			await render(ActionListCase, { items: having(own, one), own: listbox, inside });
			await userEvent.click(items()[0]);
			expect(called()).toEqual(['click', 'select', 'after']);
			await userEvent.keyboard('{Enter}');
			expect(called()).toEqual(['key', 'select', 'after']);
			await userEvent.keyboard('x');
			expect(called()).toEqual(['key']);
		});

		it.each([{}, listbox])('selects nothing once its default is prevented: %o', async (list) => {
			const prevented = {
				...own,
				onclick: prevent('click'),
				...(list === listbox && { onkeypress: prevent('key') })
			};
			await render(ActionListCase, { items: having(prevented, one), own: list, inside });
			await userEvent.click(items()[0]);
			expect(called()).toEqual(['click']);
			await userEvent.keyboard('{Enter}');
			expect(called()).not.toContain('select');
		});

		it.each(['{Enter}', ' '])(
			'keeps a menu open when onSelect prevents its default: %o',
			async (key) => {
				const kept = { onSelect: prevent('select') };
				await render(ActionListCase, { items: having(kept, one), own: listbox, inside });
				items()[0].focus();
				await userEvent.keyboard(key);
				await userEvent.click(items()[0]);
				expect(called()).toEqual(['select', 'select']);
			}
		);

		it.each([{ disabled: true }, { inactiveText }, { loading: true }])(
			'calls no onclick of an item with %o',
			async (off) => {
				await render(ActionListCase, { items: having({ ...own, ...off }, one), inside });
				const target = items()[0].querySelector<HTMLElement>('.ItemLabel')!;
				target.click();
				expect(called()).toEqual([]);
			}
		);

		it('does not scroll the page for Space', async () => {
			const { container } = await draw(both, listbox);
			container.style.height = '3000px';
			items()[0].focus();
			await userEvent.keyboard(' ');
			await new Promise(requestAnimationFrame);
			expect(scrollY).toBe(0);
		});
	});

	describe('its names and descriptions', () => {
		it.each([
			['button', {}],
			['option', single]
		])('are its own and the ones it is given: %s', async (role, own) => {
			add('p').id = 'note';
			document.getElementById('note')!.textContent = 'A note.';
			const described = { ...one, description: { text: 'Described.' } };
			await draw(
				[
					...having({ 'aria-describedby': 'note', 'aria-label': 'First' }, described),
					...having({ 'aria-labelledby': 'note' }, two)
				],
				own
			);
			await expect.element(named(role, 'First')).toHaveAccessibleDescription('A note. Described.');
			await expect.element(named(role, 'A note.')).toBeInTheDocument();
		});

		it('are of its id, where it has one', async () => {
			await draw(
				having({ id: 'mine' }, { ...one, trailing: { text: '12', own: { id: 'count' } } })
			);
			const item = named('button', 'One 12');
			await expect.element(item).toHaveAttribute('id', 'mine');
			await expect.element(item).toHaveAttribute('aria-labelledby', 'mine--label count');
		});

		it.each([
			[{ loading: true }, undefined, 'One Loading'],
			[{ loading: true }, {}, 'One Loading 12'],
			[{ inactiveText }, undefined, 'One']
		])('leave out a trailing visual that is not drawn: %o', async (own, leading, name) => {
			await draw(having(own, { ...one, leading, trailing: { text: '12' } }));
			await expect.element(named('button', name)).toBeInTheDocument();
		});

		it.each([{}, listbox])('name a group by its heading: %o', async (own) => {
			const heading = {
				html: '<b>Dairy</b> foods',
				own: own === listbox ? {} : { as: 'h3' }
			};
			await draw([{ heading, group: both }], own);
			const role = own === listbox ? 'group' : 'list';
			await expect.element(named(role, 'Dairy foods')).toBeInTheDocument();
		});

		it('name a group in a list whose role is "list" as in one without a role', async () => {
			const heading = { text: 'Dairy', own: { as: 'h3', headingWrapElement: 'li' } };
			await draw([{ heading, group: both }], { role: 'list' });
			await expect.element(named('heading', 'Dairy')).toBeInTheDocument();
			await expect.element(named('list', 'Dairy')).toBeInTheDocument();
			expect([part('Group').role, part('Group').firstElementChild!.localName]).toEqual([
				null,
				'li'
			]);
		});

		it('name a group by its role and its aria-labelledby, where it has them', async () => {
			const heading = { text: 'Dairy', own: { as: 'h3' } };
			const own = { role: 'group', 'aria-labelledby': 'note' };
			add('p').id = 'note';
			document.getElementById('note')!.textContent = 'A note';
			await draw([{ own, heading, group: both }]);
			await expect.element(named('group', 'A note')).toBeInTheDocument();
		});

		it('name a list and a group by an aria-label over their headings', async () => {
			await draw(
				[
					{
						own: { 'aria-label': 'Mine' },
						heading: { text: 'Dairy', own: { as: 'h3' } },
						group: [one]
					}
				],
				{ 'aria-label': 'All' },
				{ heading: { text: 'Foods', own: { as: 'h2' } } }
			);
			await expect.element(named('list', 'All')).toBeInTheDocument();
			await expect.element(named('list', 'Mine')).toBeInTheDocument();
		});

		it('name a list and a group by headings with ids of their own', async () => {
			const { rerender } = await draw(
				[{ heading: { text: 'Dairy', own: { as: 'h3', id: 'dairy' } }, group: [one] }],
				{},
				{ heading: { text: 'Foods', own: { as: 'h2', id: 'foods' } } }
			);
			const labels = () =>
				[part(''), part('Group').querySelector('ul')!].map((list) =>
					list.getAttribute('aria-labelledby')
				);
			expect(labels()).toEqual(['foods', 'dairy']);
			await rerender({ heading: { text: 'Foods', own: { as: 'h2', id: 'all' } } });
			expect(labels()).toEqual(['all', 'dairy']);
			await rerender({ heading: { text: 'Foods', own: { as: 'h2' } } });
			expect(labels()[0]).toBe(part('Heading').id);
			expect(labels()[0]).not.toBe('all');
			await expect.element(named('list', 'Foods')).toBeInTheDocument();
		});
	});

	it('has the font of what it is in on its buttons and its links', async () => {
		const { container } = await draw([one, { ...two, link: true, own: { href: '#two' } }]);
		container.style.fontFamily = 'monospace';
		const rows = [...document.querySelectorAll('.ActionListContent')];
		expect(rows.map((row) => row.tagName)).toEqual(['BUTTON', 'A']);
		for (const row of rows) expect(getComputedStyle(row).fontFamily).toBe('monospace');
	});

	describe('its descriptions', () => {
		const weights = () =>
			[...document.querySelectorAll('.ItemLabel')].map(
				(element) => getComputedStyle(element).fontWeight
			);
		const description = { text: 'Described' };

		it('leave the labels of one weight as an item gains or loses one by itself', async () => {
			const { rerender } = await draw(both);
			expect(weights()).toEqual(['400', '400']);
			await rerender({ items: [{ ...one, description }, two] });
			expect(weights()).toEqual(['400', '400']);
			await rerender({
				items: [
					{ ...one, description },
					{ ...two, description }
				]
			});
			expect(weights()).toEqual(['600', '600']);
			await rerender({ items: [{ ...one, description }] });
			expect(weights()).toEqual(['600']);
			await rerender({ items: [{ ...one, description }, two] });
			expect(weights()).toEqual(['400', '400']);
		});

		const long = 'A long description that does not fit on one line at all';
		const truncated = (text: string): ItemCase => ({
			...one,
			description: { text, own: { truncate: true } }
		});
		const tooltip = () => document.querySelector<HTMLElement>('[data-component="Tooltip"]');

		it('show in a tooltip while they are cut short, by their width or their text', async () => {
			const { container, rerender } = await draw([truncated(long)]);
			container.style.width = '600px';
			await expect.poll(tooltip).toBeNull();
			container.style.width = '200px';
			await expect.poll(tooltip).not.toBeNull();
			expect(tooltip()!.textContent).toBe(long);
			await rerender({ items: [truncated(`${long}, again`)] });
			await expect.poll(() => tooltip()!.textContent).toBe(`${long}, again`);
			await rerender({ items: [truncated('Short')] });
			await expect.poll(tooltip).toBeNull();
			await rerender({ items: [truncated(long)] });
			await expect.poll(tooltip).not.toBeNull();
			container.style.width = '600px';
			await expect.poll(tooltip).toBeNull();
			container.style.width = '200px';
			await expect.poll(tooltip).not.toBeNull();
			await rerender({ items: [one] });
			await expect.poll(tooltip).toBeNull();
		});

		it('leave the item its focus as they come to be cut', async () => {
			const { container, rerender } = await draw([truncated('Short')]);
			container.style.width = '200px';
			const button = page.getByRole('button').element() as HTMLElement;
			button.focus();
			await rerender({ items: [truncated(long)] });
			await expect.poll(tooltip).not.toBeNull();
			expect(document.activeElement).toBe(button);
			await expect.element(button).toHaveAccessibleDescription(long);
		});

		it('open their tooltip for the keyboard and for the pointer', async () => {
			const { container } = await draw([truncated(long), two]);
			// With room for it on both sides.
			Object.assign(container.style, { width: '200px', marginLeft: '300px' });
			await expect.poll(tooltip).not.toBeNull();
			const isOpen = () => tooltip()!.matches(':popover-open');
			await press('Tab');
			await expect.poll(isOpen).toBe(true);
			expect(tooltip()!.dataset.direction).toBe('e');
			await press('Tab');
			await expect.poll(isOpen).toBe(false);
			await userEvent.hover(items()[0]);
			await expect.poll(isOpen).toBe(true);
			await userEvent.unhover(items()[0]);
			await expect.poll(isOpen).toBe(false);
		});

		it('have a title in place of the tooltip where the item is not a button', async () => {
			const { container } = await draw([truncated(long)], single);
			container.style.width = '200px';
			await expect.poll(() => part('Description').title).toBe(long);
			expect(tooltip()).toBeNull();
		});
	});

	describe('its lines', () => {
		const between = { text: 'beside' };
		const shown = () =>
			[...document.querySelectorAll('.ActionListSubContent')].map(
				(element) => getComputedStyle(element, '::before').visibility === 'visible'
			);
		const three = [one, { ...two, description: between }, { text: 'Three' }];

		it('are drawn once above each item but the first and those after a divider', async () => {
			await draw([...three, { divider: {} }, { text: 'Four' }], { showDividers: true });
			expect(shown()).toEqual([false, true, true, false]);
			const wrap = document.querySelector('.ItemDescriptionWrap')!;
			expect(getComputedStyle(wrap, '::before').content).toBe('none');
		});

		it('are not drawn beside an active item', async () => {
			await draw([one, ...having({ active: true }, two), { text: 'Three' }], {
				showDividers: true
			});
			expect(shown()).toEqual([false, false, false]);
		});

		it.each([{}, listbox])('do not cross the ring of the focused item: %o', async (own) => {
			await draw(three, { ...own, showDividers: true });
			await press('Tab', own === listbox ? 'ArrowDown' : 'Tab');
			expect(focused()).toBe('Two');
			const [, line, next] = shown();
			expect(line).toBe(false);
			const { zIndex } = getComputedStyle(items()[1].querySelector('.ActionListContent')!);
			expect(own === listbox ? !next : zIndex === '1').toBe(true);
		});
	});

	describe('in right-to-left text', () => {
		beforeEach(() => (document.documentElement.dir = 'rtl'));

		it('is the mirror image of left-to-right text', async () => {
			const list = [
				...having({ active: true }, { ...one, leading: {}, trailing: { text: '12' } }),
				{ ...two, leading: {}, description: { text: 'beside' }, action: { own: { label: 'Pin' } } },
				{
					text: 'A label',
					description: { text: 'below', own: { variant: 'block' } },
					action: { own: { label: 'Pin', loading: true } }
				}
			];
			await draw(
				list,
				{ ...single, role: undefined },
				{ heading: { text: 'All', own: { as: 'h2' } } }
			);
			// How far each element, and what is in it, is from the side the text starts on.
			const starts = () => {
				const { left, right } = document.body.getBoundingClientRect();
				const isRtl = document.documentElement.dir === 'rtl';
				const drawn = document.querySelectorAll(
					'.ActionList *:not(svg, svg *, .Spacer), .ActionListHeader'
				);
				return [...drawn].flatMap((element) => {
					const content = document.createRange();
					content.selectNodeContents(element);
					return [element, content].map((box) => {
						const place = box.getBoundingClientRect();
						return isRtl ? right - place.right : place.left - left;
					});
				});
			};
			const mirrored = starts();
			document.documentElement.dir = 'ltr';
			const differing = starts().filter((start, index) => Math.abs(start - mirrored[index]) > 1);
			expect(mirrored.length).toBeGreaterThan(40);
			expect(differing).toEqual([]);
		});

		it('has the line by an active item on its right', async () => {
			await draw(having({ active: true }, one));
			const line = getComputedStyle(items()[0], '::after');
			expect([line.right, line.width]).toEqual(['-8px', '4px']);
		});

		it('has the square corners of a trailing action by the item', async () => {
			await draw([{ ...one, action: { own: { label: 'Pin' } } }]);
			const corners = getComputedStyle(document.querySelector('.TrailingActionButton')!);
			expect(corners.borderTopRightRadius).toBe('0px');
			expect(corners.borderBottomRightRadius).toBe('0px');
			expect(corners.borderTopLeftRadius).toBe('6px');
		});
	});

	it('keeps its tab stop on the focused item, and takes in items that come', async () => {
		const { rerender } = await draw(both, listbox);
		expect(await press('Tab', 'ArrowDown', 'End', 'Home', 'ArrowUp')).toEqual([
			'One',
			'Two',
			'Two',
			'One',
			'One'
		]);
		await rerender({ items: [...both, { text: 'Three' }] });
		await expect.poll(() => items().map((item) => item.tabIndex)).toEqual([0, -1, -1]);
		expect(await press('End')).toEqual(['Three']);
		expect(await press('PageUp', 'PageDown')).toEqual(['One', 'Three']);
	});

	it.each([
		[{ role: 'menu' }, undefined],
		[listbox, { container: 'SelectPanel' as const }],
		[listbox, { container: 'FilteredActionList' as const }]
	])('goes round in %o inside %o', async (own, inside) => {
		await render(ActionListCase, { items: both, own, inside });
		expect(await press('Tab', 'ArrowDown', 'ArrowDown', 'ArrowUp')).toEqual([
			'One',
			'Two',
			'One',
			'Two'
		]);
	});

	it('leaves the arrow keys to a component around it that asks for them', async () => {
		await render(ActionListCase, { items: both, own: listbox, inside: { enableFocusZone: false } });
		expect(await press('Tab', 'ArrowDown')).toEqual(['One', 'One']);
	});

	it('gives a divider the attributes it is given', async () => {
		await draw([one, { divider: { id: 'mine', 'data-x': 'x' } }, two]);
		expect([part('Divider').id, part('Divider').dataset.x]).toEqual(['mine', 'x']);
		expect(part('Divider').ariaHidden).toBe('true');
	});

	it("takes over the server's markup", async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const [list, ...before] = [part('', target), ...items(target)];
		const app = hydrate(ActionListCase, { target, props: served });
		flushSync();
		expect(part('', target)).toBe(list);
		expect(items(target)).toEqual(before);
		expect(list.getAttribute('aria-labelledby')).toBe('foods');
		expect(list.dataset.mixedDescriptions).toBe('true');
		const group = part('Group', target).querySelector('ul')!;
		expect(group.getAttribute('aria-labelledby')).toBe('dairy');
		await expect.element(named('link', 'Three 3')).toBeInTheDocument();
		await unmountApp(app);
	});
});
