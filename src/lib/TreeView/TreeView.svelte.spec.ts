// @primer/react 38.50.0's tests of TreeView (packages/react/src/TreeView/TreeView.test.tsx), and what the port
// does beyond them. The comparison with what Primer draws is in TreeViewPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { LiveRegionElement } from '@primer/live-region-element';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { hydrate, tick, unmount as unmountApp } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/TreeView.server.txt?raw';
import { served, trees, type TreeCase, type TreeItemCase } from '../../testing/TreeViewMarkup.js';
import { keepTabStop } from './tabStop.js';
import TreeViewCase from './TreeViewCase.test.svelte';
import TreeViewControls from './TreeViewControls.test.svelte';
import TreeViewLoaded from './TreeViewLoaded.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As BaseStyles sets it on the page.
	add('style', document.head).textContent =
		'* { box-sizing: border-box; } a { text-decoration: none; }';
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	history.replaceState(null, '', location.pathname + location.search);
	scrollTo(0, 0);
});

const item = (id: string) => document.getElementById(id)!;
const row = (id: string) => item(id).querySelector<HTMLElement>('.TreeViewItemContainer')!;
const text = (id: string) => item(id).querySelector<HTMLElement>('.TreeViewItemContentText')!;
const chevron = (id: string) => item(id).querySelector<HTMLElement>('.TreeViewItemToggle')!;
const button = (name: string) => page.getByRole('button', { name }).element() as HTMLElement;

/** The items on the page, those inside others with a dash for each: `v` is expanded, `>` is collapsed. */
const shown = () =>
	[...document.querySelectorAll<HTMLElement>('[role="treeitem"]')]
		.map(({ id, ariaLevel, ariaExpanded }) => {
			const name = /^[cs]\d+$/.test(id) ? text(id).textContent.trim() : id;
			const sign = { true: ' v', false: ' >' }[ariaExpanded ?? ''] ?? '';
			return '-'.repeat(Number(ariaLevel) - 1) + name + sign;
		})
		.join(', ');
const focused = () => document.activeElement!.id;
/** What Tab can get to in the tree. */
const tabStops = () =>
	[...document.querySelectorAll<HTMLElement>('[role="tree"] *')]
		.filter((element) => element.tabIndex >= 0 && !element.matches('a:not([href])'))
		.map((element) => element.id || element.textContent.trim());

type Handlers = {
	onSelect?: (id: string, event: Event) => void;
	onExpandedChange?: (id: string, isExpanded: boolean) => void;
	onAction?: (label: string) => void;
};

async function draw(
	items: (TreeItemCase | string)[],
	rest: Omit<TreeCase, 'items'> & Handlers = {}
) {
	const all = items.map((each) => (typeof each === 'string' ? { id: each } : each));
	return render(TreeViewCase, { items: all, ...rest });
}

const press = async (...keys: string[]) => {
	for (const key of keys) await userEvent.keyboard(key);
	await tick();
};
const focus = async (id: string) => {
	item(id).focus();
	await tick();
};

const open = { defaultExpanded: true };
/** src v, with lib > and app in it, and docs > and zz. */
const files: TreeItemCase[] = [
	{
		id: 'src',
		props: open,
		items: [{ id: 'lib', items: [{ id: 'deep' }] }, { id: 'app' }]
	},
	{ id: 'docs', items: [{ id: 'guide' }] },
	{ id: 'zz' }
];

describe('TreeView', () => {
	it('is a tree of items', async () => {
		await draw(files);
		await expect.element(page.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
		expect(shown()).toBe('src v, -lib >, -app, docs >, zz');
	});

	it('passes its attributes on, and is named by another element', async () => {
		await draw(['one'], {
			tree: { class: 'mine', 'aria-labelledby': 'heading', id: 'tree' } as TreeCase['tree']
		});
		const tree = page.getByRole('tree', { name: 'Files' });
		await expect.element(tree).toHaveClass('mine');
		await expect.element(tree).toHaveAttribute('id', 'tree');
	});

	it('shows the level of its items by lines, while the mouse or the focus is in it', async () => {
		await draw(files);
		const line = item('app').querySelector('.TreeViewItemLevelLine')!;
		const color = () => getComputedStyle(line).borderInlineEndColor;
		expect(color()).toBe('rgba(0, 0, 0, 0)');
		await focus('zz');
		expect(color()).not.toBe('rgba(0, 0, 0, 0)');
	});

	it('cuts long names, unless it is told not to', async () => {
		const target = add('div');
		target.style.width = '320px';
		const [one] = trees['a long name'].items;
		const { rerender } = await render(TreeViewCase, { target, props: { items: [one] } });
		expect(row('long').offsetHeight).toBeLessThan(40);
		expect(text('long').scrollWidth).toBeGreaterThan(text('long').clientWidth);
		await rerender({ tree: { truncate: false } });
		expect(row('long').offsetHeight).toBeGreaterThan(40);
		expect(text('long').scrollWidth).toBe(text('long').clientWidth);
	});
});

describe('TreeView.Item', () => {
	it('is named by its text, and described by its visuals', async () => {
		await draw(trees.visuals.items);
		await expect
			.element(page.getByRole('treeitem', { name: 'added', exact: true }))
			.toHaveAccessibleDescription('File Added');
		expect(item('bare').getAttribute('aria-describedby')!.split(' ')).toHaveLength(2);
	});

	it('is described by an element of the app too', async () => {
		await draw([
			{ id: 'one', leading: { label: 'File' }, props: { 'aria-describedby': 'heading' } },
			{ id: 'two', props: { 'aria-describedby': 'heading' } },
			'three'
		]);
		await expect.element(item('one')).toHaveAccessibleDescription('Files File');
		await expect.element(item('two')).toHaveAccessibleDescription('Files');
		await expect.element(item('three')).not.toHaveAttribute('aria-describedby');
	});

	it('is marked as the current one', async () => {
		await draw([{ id: 'one', props: { current: true } }, 'two']);
		await expect.element(item('one')).toHaveAttribute('aria-current', 'true');
		await expect.element(item('two')).not.toHaveAttribute('aria-current');
	});

	it('starts expanded where it is the current one, and where it is told to', async () => {
		await draw([
			{ id: 'current', props: { current: true }, items: [{ id: 'one' }] },
			{ id: 'told', props: open, items: [{ id: 'two' }] },
			{ id: 'not', props: { current: true, defaultExpanded: false }, items: [{ id: 'three' }] },
			{ id: 'plain', items: [{ id: 'four' }] }
		]);
		expect(shown()).toBe('current v, -one, told v, -two, not >, plain >');
	});

	it('expands and collapses as it or its chevron is pressed', async () => {
		const onExpandedChange = vi.fn();
		await draw(files, { onExpandedChange });
		await userEvent.click(text('docs'));
		expect(shown()).toContain('docs v, -guide');
		await userEvent.click(chevron('docs'));
		expect(shown()).toContain('docs >, zz');
		expect(onExpandedChange.mock.calls).toEqual([
			['docs', true],
			['docs', false]
		]);
	});

	it('is the one that was pressed, and not one around it', async () => {
		const onExpandedChange = vi.fn();
		await draw(files, { onExpandedChange });
		await userEvent.click(text('lib'));
		await userEvent.click(text('app'));
		expect(onExpandedChange.mock.calls).toEqual([['lib', true]]);
		expect(shown()).toBe('src v, -lib v, --deep, -app, docs >, zz');
	});

	it("does what its onSelect says as it is pressed, and expands by its chevron's", async () => {
		const onSelect = vi.fn<(id: string, event: Event) => void>();
		const onExpandedChange = vi.fn();
		await draw(files, { onSelect, onExpandedChange });
		await userEvent.click(text('docs'));
		expect(onSelect.mock.calls.map(([id, { type }]) => [id, type])).toEqual([['docs', 'click']]);
		expect(onExpandedChange).not.toHaveBeenCalled();
		await userEvent.click(chevron('docs'));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(onExpandedChange.mock.calls).toEqual([['docs', true]]);
	});

	it('does what its onSelect says as it is pressed with the middle button', async () => {
		const onSelect = vi.fn<(id: string, event: Event) => void>();
		const { rerender } = await draw(files, { onSelect });
		await userEvent.click(text('lib'), { button: 'middle' });
		await userEvent.click(text('lib'), { button: 'right' });
		expect(onSelect.mock.calls.map(([id, { type }]) => [id, type])).toEqual([['lib', 'auxclick']]);
		await rerender({ onSelect: undefined });
		await userEvent.click(text('lib'), { button: 'middle' });
		expect(shown()).toContain('-lib >');
	});

	it('is as it was when what it is in is expanded again', async () => {
		await draw(files);
		await userEvent.click(text('lib'));
		await userEvent.click(text('src'));
		expect(shown()).toBe('src >, docs >, zz');
		await userEvent.click(text('src'));
		expect(shown()).toBe('src v, -lib v, --deep, -app, docs >, zz');
	});

	it('only says that it was expanded or collapsed when it was', async () => {
		const onExpandedChange = vi.fn();
		await draw([...files, { id: 'none', props: { expanded: null }, items: [{ id: 'one' }] }], {
			onExpandedChange
		});
		await userEvent.click(text('zz'));
		await userEvent.click(text('none'));
		await focus('zz');
		await press('{Enter}', ' ', '{ArrowRight}', '{ArrowLeft}');
		await focus('src');
		await press('{ArrowRight}');
		expect(onExpandedChange).not.toHaveBeenCalled();
	});

	it('has no chevron and nothing to expand with null', async () => {
		await draw([{ id: 'none', props: { expanded: null, ...open }, items: [{ id: 'one' }] }]);
		expect(shown()).toBe('none');
		expect(chevron('none')).toBeNull();
	});

	it('binds whether it is expanded', async () => {
		const app = $state<{ expanded?: boolean | null }>({});
		const { rerender } = await render(TreeViewLoaded, {
			names: ['one'],
			get expanded() {
				return app.expanded;
			},
			set expanded(next) {
				app.expanded = next;
			}
		});
		expect(shown()).toBe('src >, last');
		await userEvent.click(text('src'));
		expect(app.expanded).toBe(true);
		app.expanded = false;
		await tick();
		expect(shown()).toBe('src >, last');
		app.expanded = true;
		await rerender({ names: ['one', 'two'] });
		expect(shown()).toBe('src v, -one, -two, last');
	});

	it('tells what is bound that it starts expanded', async () => {
		const app = $state<{ expanded?: boolean | null }>({});
		await render(TreeViewLoaded, {
			names: ['one'],
			defaultExpanded: true,
			get expanded() {
				return app.expanded;
			},
			set expanded(next) {
				app.expanded = next;
			}
		});
		expect(app.expanded).toBe(true);
	});

	it('is as it was left where the app draws it again with other props', async () => {
		const { rerender } = await draw(files);
		await userEvent.click(text('docs'));
		await rerender({
			items: files.map((each) => ({ ...each, props: { ...each.props, title: 'a' } }))
		});
		expect(item('docs').title).toBe('a');
		expect(shown()).toContain('docs v, -guide');
	});

	it("calls the app's own handlers, which can keep it from doing what it does", async () => {
		const calls: string[] = [];
		const log = ({ type }: Event) => calls.push(type);
		const { rerender } = await draw([
			{
				id: 'one',
				props: { onclick: log, onkeydown: log, onfocus: log, onblur: log }
			},
			{
				id: 'two',
				items: [{ id: 'in this' }],
				props: {
					onclick: (event: Event) => event.preventDefault(),
					onauxclick: (event: Event) => event.preventDefault(),
					onkeydown: (event: Event) => event.preventDefault()
				}
			}
		]);
		await userEvent.click(text('one'));
		await press('{ArrowDown}', '{ArrowDown}');
		expect(calls).toEqual(['focus', 'click', 'keydown', 'blur']);
		await userEvent.click(text('two'));
		await press('{Enter}', '{ArrowRight}', '{ArrowUp}');
		expect(shown()).toBe('one, two >');
		expect(focused()).toBe('two');
		const onSelect = vi.fn();
		await rerender({ onSelect });
		await userEvent.click(text('two'), { button: 'middle' });
		expect(onSelect).not.toHaveBeenCalled();
	});

	it('is drawn once it is in sight where its size is given', async () => {
		await draw(trees['drawn when seen'].items);
		const { contentVisibility, containIntrinsicHeight } = getComputedStyle(row('two'));
		expect([contentVisibility, containIntrinsicHeight]).toEqual(['auto', 'auto 32px']);
	});

	it('has an outline with the focus and a bar as the current one in forced colors', async (test) => {
		if (server.browser !== 'chromium') return test.skip();
		const session = cdp();
		const emulate = (value: string) =>
			session.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] });
		onTestFinished(async () => void (await emulate('')));
		await emulate('active');
		await draw([{ id: 'one', props: { current: true } }]);
		await userEvent.keyboard('{Tab}');
		const canvas = add('div');
		canvas.style.backgroundColor = 'Canvas';
		const colors = [
			getComputedStyle(row('one')).outlineColor,
			getComputedStyle(row('one'), '::after').backgroundColor
		];
		expect(getComputedStyle(row('one')).outlineStyle).toBe('solid');
		for (const color of colors) expect(color).not.toBe(getComputedStyle(canvas).backgroundColor);
	});
});

describe('TreeView.Item as a link', () => {
	const links: TreeItemCase[] = [
		{
			id: 'guides',
			props: { as: 'a', href: '#guides' },
			items: [{ id: 'start', props: { as: 'a', href: '#start' } }]
		},
		{ id: 'home', props: { as: 'a', href: '#home' } }
	];

	it('has the items inside it beside it, and owns them', async () => {
		await draw(links);
		await expect.element(item('guides')).not.toHaveAttribute('aria-owns');
		await userEvent.click(chevron('guides'));
		expect(item('guides').querySelector('a')).toBeNull();
		expect(item('guides').parentElement!.role).toBe('none');
		const group = page.getByRole('group', { name: 'guides' }).element();
		expect(group.contains(item('start'))).toBe(true);
		await expect.element(item('guides')).toHaveAttribute('aria-owns', group.id);
	});

	it('is followed as it is pressed, and not by its chevron', async () => {
		await draw(links);
		await userEvent.click(chevron('guides'));
		expect([location.hash, shown()]).toEqual(['', 'guides v, -start, home']);
		await userEvent.click(text('start'));
		expect(location.hash).toBe('#start');
	});

	it.each(['{Enter}', ' '])('is followed and selected once with the key "%s"', async (key) => {
		const onSelect = vi.fn<(id: string, event: Event) => void>();
		const { rerender } = await draw(links, { onSelect });
		await focus('home');
		await press(key);
		expect(onSelect.mock.calls.map(([id, { type }]) => [id, type])).toEqual([['home', 'click']]);
		expect(location.hash).toBe('#home');
		await rerender({ onSelect: undefined });
		await focus('guides');
		await press(key);
		expect([location.hash, shown()]).toEqual(['#guides', 'guides v, -start, home']);
	});

	it('is pressed once by a key where it is a button', async () => {
		const onSelect = vi.fn<(id: string, event: Event) => void>();
		await draw([{ id: 'one', props: { as: 'button' } }], { onSelect });
		await focus('one');
		await press('{Enter}', ' ');
		expect(onSelect.mock.calls.map(([, { type }]) => type)).toEqual(['click', 'click']);
	});

	it('is left and entered with the arrow keys', async () => {
		await draw(links);
		await focus('guides');
		await press('{ArrowRight}', '{ArrowRight}');
		expect(focused()).toBe('start');
		await press('{ArrowLeft}');
		expect(focused()).toBe('guides');
		await press('{ArrowLeft}');
		expect(shown()).toBe('guides >, home');
	});

	it('has room for the handle of the item that it is in, as others do', async () => {
		const inside = (as: 'a' | 'li'): TreeItemCase[] => [
			{ id: `${as} one`, hasHandle: true, props: { as, ...open }, items: [{ id: `${as} two` }] }
		];
		await draw([...inside('a'), ...inside('li')]);
		expect(text('a two').offsetLeft).toBe(text('li two').offsetLeft);
	});
});

describe('The keyboard in a TreeView', () => {
	it('goes from one item to the next, in and out of others', async () => {
		await draw(files);
		await focus('src');
		await press('{ArrowDown}', '{ArrowDown}', '{ArrowDown}');
		expect(focused()).toBe('docs');
		await press('{ArrowUp}');
		expect(focused()).toBe('app');
		await press('{End}');
		expect(focused()).toBe('zz');
		await press('{ArrowDown}');
		expect(focused()).toBe('zz');
		await press('{Home}');
		expect(focused()).toBe('src');
		await press('{ArrowUp}');
		expect(focused()).toBe('src');
	});

	it('expands, enters, leaves and collapses an item with the arrows', async () => {
		await draw(files);
		await focus('docs');
		await press('{ArrowRight}');
		expect([shown(), focused()]).toEqual(['src v, -lib >, -app, docs v, -guide, zz', 'docs']);
		await press('{ArrowRight}');
		expect(focused()).toBe('guide');
		await press('{ArrowRight}');
		expect(focused()).toBe('guide');
		await press('{ArrowLeft}');
		expect([shown(), focused()]).toEqual(['src v, -lib >, -app, docs v, -guide, zz', 'docs']);
		await press('{ArrowLeft}');
		expect([shown(), focused()]).toEqual(['src v, -lib >, -app, docs >, zz', 'docs']);
		await press('{ArrowLeft}');
		expect(focused()).toBe('docs');
		await focus('lib');
		await press('{ArrowLeft}');
		expect(focused()).toBe('src');
	});

	it('has the arrows the other way around in right-to-left text', async () => {
		document.documentElement.dir = 'rtl';
		await draw(files);
		await focus('docs');
		await press('{ArrowRight}');
		expect(shown()).toContain('docs >');
		await press('{ArrowLeft}', '{ArrowLeft}');
		expect(focused()).toBe('guide');
		await press('{ArrowRight}', '{ArrowRight}');
		expect([focused(), shown()]).toEqual(['docs', 'src v, -lib >, -app, docs >, zz']);
	});

	it("leaves the browser's own keys alone", async () => {
		await draw(files);
		await focus('docs');
		const send = (init: KeyboardEventInit) =>
			item('docs').dispatchEvent(
				new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
			);
		for (const key of ['ArrowLeft', 'ArrowRight'])
			for (const modifier of ['altKey', 'metaKey'])
				expect(send({ key, [modifier]: true })).toBe(true);
		for (const modifier of ['altKey', 'metaKey', 'ctrlKey'])
			expect(send({ key: 's', [modifier]: true })).toBe(true);
		await tick();
		expect([focused(), shown()]).toEqual(['docs', 'src v, -lib >, -app, docs >, zz']);
	});

	it('takes the keys that it knows from the page, and no others', async () => {
		await draw([...files, { id: 'link', props: { as: 'a', href: '#link' } }]);
		const isLeft = (id: string, key: string, init?: KeyboardEventInit) =>
			item(id).dispatchEvent(
				new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
			);
		await focus('zz');
		const taken = [
			'ArrowUp',
			'ArrowDown',
			'Home',
			'End',
			'PageUp',
			'PageDown',
			'Backspace',
			' ',
			'z'
		];
		for (const key of [...taken, 'ArrowLeft', 'ArrowRight', 'Enter'])
			expect([key, isLeft('zz', key)]).toEqual([key, false]);
		for (const key of ['Tab', 'Escape', 'F5', 'Shift'])
			expect([key, isLeft('zz', key)]).toEqual([key, true]);
		// What a link does with it is the browser's, such as in another tab.
		expect(isLeft('link', 'Enter', { ctrlKey: true })).toBe(true);
		// It has no secondary actions to show.
		expect(isLeft('zz', 'U', { ctrlKey: true, shiftKey: true })).toBe(true);
	});

	it('goes to the item around with Backspace, which stays expanded', async () => {
		await draw(files);
		await focus('app');
		await press('{Backspace}');
		expect([focused(), shown()]).toEqual(['src', 'src v, -lib >, -app, docs >, zz']);
		await press('{Backspace}');
		expect(focused()).toBe('src');
	});

	it('goes by as many items as there is room for with Page Up and Page Down', async () => {
		const target = add('div');
		Object.assign(target.style, { height: '170px', overflow: 'auto', lineHeight: '1.5' });
		const items = Array.from({ length: 20 }, (_, index) => ({ id: `item ${index}` }));
		await render(TreeViewCase, { target, props: { items } });
		await focus('item 1');
		const at = [];
		for (const key of [
			'PageDown',
			'PageDown',
			'PageDown',
			'PageDown',
			'PageUp',
			'Home',
			'PageUp'
		]) {
			await press(`{${key}}`);
			at.push(focused());
		}
		expect(at).toEqual(['item 6', 'item 11', 'item 16', 'item 19', 'item 14', 'item 0', 'item 0']);
		await press('{ArrowDown}', '{ArrowDown}', '{PageUp}');
		expect(focused()).toBe('item 0');
	});

	it('has the row of the item it goes to in sight', async () => {
		const target = add('div');
		Object.assign(target.style, { height: '170px', overflow: 'auto', lineHeight: '1.5' });
		const items = Array.from({ length: 20 }, (_, index) => ({ id: `item ${index}` }));
		await render(TreeViewCase, { target, props: { items } });
		await focus('item 0');
		await press('{End}');
		await expect
			.poll(() => row('item 19').getBoundingClientRect().bottom)
			.toBeLessThanOrEqual(target.getBoundingClientRect().bottom);
	});

	it.each(['{Enter}', ' '])('expands and collapses an item with the key "%s"', async (key) => {
		const onExpandedChange = vi.fn();
		await draw(files, { onExpandedChange });
		await focus('docs');
		await press(key);
		expect(shown()).toContain('docs v, -guide');
		await press(key);
		expect(shown()).toContain('docs >');
		expect(onExpandedChange).toHaveBeenCalledTimes(2);
	});

	it.each(['{Enter}', ' '])('selects an item with the key "%s"', async (key) => {
		const onSelect = vi.fn<(id: string, event: Event) => void>();
		await draw(files, { onSelect });
		await focus('lib');
		await press(key);
		expect(onSelect.mock.calls.map(([id, { type }]) => [id, type])).toEqual([['lib', 'keydown']]);
		expect(shown()).toContain('-lib >');
	});

	it("doesn't scroll the page with Space", async () => {
		await draw(files);
		add('div').style.height = '3000px';
		await focus('docs');
		await press(' ');
		await new Promise((resolve) => setTimeout(resolve, 200));
		expect(scrollY).toBe(0);
	});
});

describe('Typing in a TreeView', () => {
	beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));

	const type = async (letters: string) => {
		for (const key of letters)
			document.activeElement!.dispatchEvent(
				new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
			);
		await tick();
	};
	const press = (key: string) =>
		document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
	const pause = (ms = 300) => vi.advanceTimersByTime(ms);

	it('goes to the next item whose name starts with a letter, and around', async () => {
		await draw(['alpha', 'lab', 'beta', 'bread', 'charlie']);
		await focus('alpha');
		const at = [];
		for (const letter of ['b', 'B', 'b', 'x', 'c']) {
			await type(letter);
			pause();
			at.push(focused());
		}
		expect(at).toEqual(['beta', 'bread', 'beta', 'beta', 'charlie']);
	});

	it('takes the letters that follow each other for one name', async () => {
		await draw(['alpha', 'beta', 'bread', 'bronze', 'bronze too', 'nine']);
		await focus('alpha');
		await type('br');
		expect(focused()).toBe('bread');
		pause(299);
		await type('o');
		expect(focused()).toBe('bronze');
		// Each letter starts the pause again, and the item stays while its name goes on.
		pause(299);
		await type('n');
		expect(focused()).toBe('bronze');
		pause();
		await type('a');
		expect(focused()).toBe('alpha');
	});

	it('finds an item by its text, also where it has secondary actions or a visual with a label', async () => {
		await draw([
			'one',
			{ id: 'two', actions: [{ label: 'Add' }] },
			{ id: 'three', leading: { label: 'File' } },
			{ id: 'four', trailing: { text: '+', label: 'Added' } }
		]);
		await focus('one');
		for (const [letters, id] of [
			['tw', 'two'],
			['th', 'three'],
			['f', 'four']
		]) {
			await type(letters);
			expect(focused()).toBe(id);
			pause();
		}
	});

	it("doesn't take the name of a key for letters", async () => {
		await draw(['one', 'two']);
		await focus('one');
		press('Shift');
		await type('T');
		expect(focused()).toBe('two');
	});

	it('finds an item by what names it in place of its text', async () => {
		await draw([
			'one',
			{ id: 'two', props: { 'aria-label': 'Nine' } },
			{ id: 'three', props: { 'aria-labelledby': 'heading' } }
		]);
		await focus('one');
		await type('n');
		expect(focused()).toBe('two');
		pause();
		await type('f');
		expect(focused()).toBe('three');
		pause();
		await type('t');
		expect(focused()).toBe('three');
	});

	it("keeps a letter from the page's own shortcuts", async () => {
		const shortcut = vi.fn();
		const controller = new AbortController();
		onTestFinished(() => controller.abort());
		document.addEventListener('keydown', shortcut, controller);
		await draw(['one', 'two']);
		await focus('one');
		await type('t');
		expect(shortcut).not.toHaveBeenCalled();
	});
});

describe('The tab stop of a TreeView', () => {
	it('is the first item, and then the one that had the focus', async () => {
		await draw(files);
		expect(tabStops()).toEqual(['src']);
		await focus('src');
		await press('{ArrowDown}');
		expect(tabStops()).toEqual(['lib']);
	});

	it('is the current item, which the focus goes to from elsewhere', async () => {
		add('button').textContent = 'outside';
		await draw(['one', { id: 'two', props: { current: true } }, 'three']);
		expect(tabStops()).toEqual(['two']);
		await focus('two');
		await press('{ArrowDown}');
		expect(focused()).toBe('three');
		button('outside').focus();
		await focus('three');
		expect(focused()).toBe('two');
	});

	it('is where it was pressed, also from elsewhere', async () => {
		add('button').textContent = 'outside';
		await draw(['one', { id: 'two', props: { current: true } }, 'three']);
		button('outside').focus();
		await userEvent.click(text('three'));
		expect([focused(), tabStops()]).toEqual(['three', ['three']]);
		button('outside').focus();
		await focus('one');
		expect(focused()).toBe('two');
	});

	it('is the item that had the focus before the tree was watched', () => {
		const tree = add('ul');
		tree.innerHTML =
			'<li role="treeitem" tabindex="-1">1</li><li role="treeitem" tabindex="-1">2</li>';
		const [first, second] = tree.querySelectorAll('li');
		second.focus();
		onTestFinished(keepTabStop(tree).stop);
		expect([first.tabIndex, second.tabIndex]).toEqual([-1, 0]);
	});

	it('is another item once its own is gone', async () => {
		await draw(files);
		await focus('app');
		expect(tabStops()).toEqual(['app']);
		await userEvent.click(text('src'));
		expect(tabStops()).toEqual(['src']);
		await userEvent.click(text('src'));
		await focus('app');
		chevron('src').click();
		await expect.poll(tabStops).toEqual(['src']);
	});

	it('is none of the controls in its items, nor one that comes to be', async () => {
		const { rerender } = await render(TreeViewControls, {});
		expect(tabStops()).toEqual(['first']);
		await rerender({ href: '#there', hasLate: true });
		await expect.poll(tabStops).toEqual(['first']);
		button('before').focus();
		await focus('first');
		expect(focused()).toBe('late');
		await expect.poll(tabStops).toEqual(['late']);
	});

	it('has the item with the focus as the selected one', async () => {
		await draw(files);
		const selected = () =>
			[...document.querySelectorAll('[aria-selected="true"]')].map((element) => element.id);
		expect(selected()).toEqual([]);
		await focus('lib');
		expect(selected()).toEqual(['lib']);
		await press('{ArrowDown}');
		expect(selected()).toEqual(['app']);
		item('app').blur();
		await tick();
		expect(selected()).toEqual([]);
	});
});

describe('A control in an item', () => {
	it('is told whether the item is expanded, in a leading action or a visual', async () => {
		await render(TreeViewControls, {});
		const told = () => [
			item('folder').querySelector('.TreeViewItemLeadingAction')!.textContent.trim(),
			item('folder').querySelector('.TreeViewItemVisual')!.textContent.trim()
		];
		expect(told()).toEqual(['+', 'hidden']);
		await userEvent.click(chevron('folder'));
		expect(told()).toEqual(['-', 'shown']);
	});

	it('leaves the item as it is in a leading action', async () => {
		const onExpandedChange = vi.fn();
		const onpress = vi.fn();
		await render(TreeViewControls, { onExpandedChange, onpress });
		await userEvent.click(item('folder').querySelector('.TreeViewItemLeadingAction button')!);
		await press('{Enter}', ' ');
		expect(onpress).toHaveBeenCalledTimes(3);
		expect(onExpandedChange).not.toHaveBeenCalled();
	});

	it('has its keys and its presses for itself', async () => {
		const onExpandedChange = vi.fn();
		const onpress = vi.fn();
		await render(TreeViewControls, { onExpandedChange, onpress, href: '#there' });
		const input = page.getByRole('textbox', { name: 'Name', includeHidden: true });
		await userEvent.click(input);
		await press('{Home}', '{ArrowRight}', 'b', ' ', '{Enter}', '{ArrowLeft}', 'f');
		await expect.element(input).toHaveValue('fbf older');
		await userEvent.click(button('press'));
		await press('{Enter}', ' ');
		expect(onpress).toHaveBeenCalledTimes(3);
		const box = page.getByRole('checkbox', { includeHidden: true });
		await userEvent.click(page.getByText('Keep'));
		await expect.element(box).toBeChecked();
		await userEvent.click(page.getByTestId('link'));
		expect(location.hash).toBe('#there');
		expect(onExpandedChange).not.toHaveBeenCalled();
	});

	it('can be given the focus from elsewhere', async () => {
		await render(TreeViewControls, { hasLate: true });
		button('before').focus();
		page.getByRole('textbox', { name: 'Name', includeHidden: true }).element().focus();
		expect((document.activeElement as HTMLInputElement).value).toBe('folder');
	});

	it('keeps the page from scrolling by an arrow key where it is a button', async () => {
		await render(TreeViewControls, {});
		const send = (to: Element) =>
			to.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
			);
		button('press').focus();
		expect(send(button('press'))).toBe(false);
		expect(document.activeElement).toBe(button('press'));
		const box = page.getByRole('checkbox', { includeHidden: true }).element();
		box.focus();
		expect(send(box)).toBe(true);
	});
});

describe('TreeView.SubTree', () => {
	it.each([
		['the text of its item', {}, undefined, 'src'],
		['that and not its shortcut', { hasActions: true }, undefined, 'src'],
		["its item's aria-label", { 'aria-label': 'Source' }, undefined, 'Source'],
		["its item's aria-labelledby", { 'aria-labelledby': 'heading' }, undefined, 'Files'],
		['its own aria-label', {}, 'Custom', 'Custom']
	] as [string, Record<string, unknown>, string | undefined, string][])(
		'is named by %s',
		async (_, { hasActions, ...props }, label, name) => {
			await draw([
				{
					id: 'src',
					props: { ...open, ...props },
					leading: { isFolder: true, label: 'Directory' },
					trailing: { text: 'M', label: 'Modified' },
					actions: hasActions ? [{ label: 'Add' }] : undefined,
					items: [{ id: 'one' }],
					subTree: { 'aria-label': label }
				}
			]);
			await expect.element(page.getByRole('group', { name, exact: true })).toBeInTheDocument();
		}
	);

	it('says that it has no items, whichever way it has none', async () => {
		const { rerender } = await render(TreeViewLoaded, { defaultExpanded: true });
		expect(shown()).toBe('src v, -No items found, last');
		await rerender({ names: [] });
		expect(shown()).toBe('src v, -No items found, last');
		await rerender({ names: ['one'] });
		expect(shown()).toBe('src v, -one, last');
		await rerender({ names: [], state: 'done' });
		expect(shown()).toBe('src v, -No items found, last');
		await rerender({ names: [], state: 'initial' });
		expect(shown()).toBe('src v, last');
	});

	it("isn't said to be collapsed where it is known to have no items", async () => {
		const { rerender } = await render(TreeViewLoaded, { names: ['one'] });
		await expect.element(item('src')).toHaveAttribute('aria-expanded', 'false');
		await rerender({ names: undefined });
		await expect.element(item('src')).not.toHaveAttribute('aria-expanded');
		await userEvent.click(text('src'));
		await expect.element(item('src')).toHaveAttribute('aria-expanded', 'true');
		await userEvent.click(text('src'));
		await rerender({ names: undefined, state: 'loading' });
		await expect.element(item('src')).toHaveAttribute('aria-expanded', 'false');
	});

	it('says what is loading and what is missing in muted text', async () => {
		const { rerender } = await render(TreeViewLoaded, { defaultExpanded: true });
		const muted = getComputedStyle(chevron('src')).color;
		const color = (words: string) => getComputedStyle(page.getByText(words).element()).color;
		expect(color('No items found')).toBe(muted);
		await rerender({ state: 'loading' });
		expect(color('Loading...')).toBe(muted);
		expect(getComputedStyle(text('src')).color).not.toBe(muted);
	});

	it('has lines of several widths for as many items as are loading', async () => {
		const target = add('div');
		target.style.width = '320px';
		await render(TreeViewLoaded, {
			target,
			props: { defaultExpanded: true, state: 'loading', count: 6 }
		});
		const lines = [...document.querySelectorAll<HTMLElement>('.TreeItemSkeletonTextStyles')];
		const room = lines[0].parentElement!.clientWidth;
		expect(lines.map((line) => Math.round((line.offsetWidth / room) * 100))).toEqual([
			67, 47, 73, 64, 50, 67
		]);
		await expect
			.element(page.getByRole('treeitem', { name: 'Loading 6 items' }))
			.toBeInTheDocument();
	});
});

describe('Loading in a TreeView', () => {
	const region = () => document.querySelector<LiveRegionElement>('live-region')!;
	const said = () => region().getMessage('polite');

	it.each([false, true])('is announced, with secondary actions: %s', async (hasActions) => {
		const { rerender } = await render(TreeViewLoaded, { hasActions, defaultExpanded: true });
		await rerender({ state: 'loading' });
		await expect.poll(said).toBe('src content loading');
		await rerender({ state: 'done', names: ['one'] });
		await expect.poll(said).toBe('src content loaded');
		await rerender({ state: 'loading' });
		await expect.poll(said).toBe('src content loading');
		await rerender({ state: 'done', names: [] });
		await expect.poll(said).toBe('src is empty');
	});

	it("isn't said to be empty where it was collapsed meanwhile", async () => {
		const { rerender } = await render(TreeViewLoaded, { state: 'loading' });
		await expect.poll(said).toBe('src content loading');
		await rerender({ state: 'done', names: ['one'] });
		await expect.poll(said).toBe('src content loaded');
		await rerender({ state: 'loading' });
		await rerender({ state: 'done', names: undefined });
		await expect.poll(said).toBe('src is empty');
	});

	it('hands the focus on to the first item, or back to the item', async () => {
		const { rerender } = await render(TreeViewLoaded, { state: 'loading', defaultExpanded: true });
		await focus('src');
		await press('{ArrowDown}');
		expect(document.activeElement!.textContent).toContain('Loading...');
		await rerender({ state: 'done', names: ['one', 'two'] });
		expect(focused()).toBe('one');
		await rerender({ state: 'loading' });
		await focus('src');
		await press('{ArrowDown}');
		await rerender({ state: 'done', names: undefined });
		expect(shown()).toContain('-No items found');
		expect(document.activeElement!.textContent).toContain('No items found');
	});

	it('hands the focus back to the item where it is collapsed as they are loaded', async () => {
		const { rerender } = await render(TreeViewLoaded, { state: 'loading', expanded: true });
		await focus('src');
		await press('{ArrowDown}');
		await rerender({ state: 'done', names: ['one'], expanded: false });
		expect([focused(), shown()]).toEqual(['src', 'src >, last']);
	});

	it("isn't said where the items were there from the start", async () => {
		await render(TreeViewLoaded, { state: 'done', names: ['one'], defaultExpanded: true });
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(document.querySelector('live-region')).toBeNull();
	});

	it("leaves the focus where it is, if it isn't on what says so", async () => {
		const { rerender } = await render(TreeViewLoaded, { state: 'loading', defaultExpanded: true });
		await focus('last');
		await rerender({ state: 'done', names: ['one'] });
		expect(focused()).toBe('last');
	});
});

describe('TreeView.ErrorDialog', () => {
	const dialog = () => document.querySelector('dialog');

	async function fail() {
		const calls: string[] = [];
		const { rerender } = await render(TreeViewLoaded, {
			state: 'loading',
			defaultExpanded: true,
			onExpandedChange: (isExpanded) => calls.push(`expanded ${isExpanded}`),
			onRetry() {
				calls.push('retry');
				void rerender({ state: 'loading', isBroken: false });
			},
			onDismiss() {
				calls.push('dismiss');
				void rerender({ state: 'initial', isBroken: false });
			}
		});
		await focus('src');
		await press('{ArrowDown}');
		await rerender({ state: 'error', isBroken: true });
		await expect.element(page.getByRole('alertdialog', { name: 'Error' })).toBeInTheDocument();
		expect(document.activeElement).toBe(button('Retry'));
		// The item behind it hasn't the focus.
		expect(document.querySelector('[aria-selected="true"]')).toBeNull();
		return calls;
	}

	it.each([
		['a press', () => userEvent.click(button('Retry'))],
		['Enter', () => press('{Enter}')],
		['Space', () => press(' ')]
	])('tries again with %s, and leaves the item expanded', async (_, act) => {
		const calls = await fail();
		await act();
		await expect.poll(dialog).toBeNull();
		expect(calls).toEqual(['retry']);
		expect(shown()).toBe('src v, -Loading..., last');
		expect(focused()).toBe('src');
	});

	it.each([
		['its button', () => userEvent.click(button('Dismiss'))],
		['Escape', () => press('{Escape}')]
	])('collapses the item as it is dismissed with %s', async (_, act) => {
		const calls = await fail();
		await act();
		await expect.poll(dialog).toBeNull();
		expect(calls).toEqual(['expanded false', 'dismiss']);
		expect(shown()).toBe('src >, last');
		expect(focused()).toBe('src');
	});

	it('stays as its message is pressed, and has the arrow keys for itself', async () => {
		const calls = await fail();
		await userEvent.click(page.getByText('It is gone'));
		await press('{ArrowDown}', '{ArrowLeft}', '{Home}', 'l');
		expect(dialog()).not.toBeNull();
		expect(dialog()!.contains(document.activeElement)).toBe(true);
		expect(calls).toEqual([]);
	});

	it('has its buttons in the tab order', async () => {
		await fail();
		const buttons = [...dialog()!.querySelectorAll('button')];
		expect(buttons.length).toBeGreaterThan(1);
		for (const each of buttons) expect(each.tabIndex).toBe(0);
	});
});

describe('The secondary actions of an item', () => {
	const shortcut = '{Control>}{Shift>}u{/Shift}{/Control}';
	const both = [{ label: 'Comments', count: 3 }, { label: 'More' }];

	it('are buttons for the mouse, which leave the item as it is', async () => {
		const onAction = vi.fn();
		const onExpandedChange = vi.fn();
		await draw([{ id: 'src', actions: both, items: [{ id: 'one' }] }], {
			onAction,
			onExpandedChange
		});
		const buttons = [...row('src').querySelectorAll('button')];
		expect(buttons).toHaveLength(2);
		expect(buttons[0].textContent).toContain('3');
		for (const each of buttons) await userEvent.click(each);
		expect(onAction.mock.calls).toEqual([['Comments src'], ['More src']]);
		expect(onExpandedChange).not.toHaveBeenCalled();
		await press('{ArrowDown}');
		expect(focused()).toBe('src');
	});

	it('are in the name of the item by the keys that show them', async () => {
		await draw([
			{ id: 'one', actions: [{ label: 'Add' }] },
			{ id: 'two', actions: both, props: { 'aria-label': 'Its name' } },
			{ id: 'three', actions: [] }
		]);
		await expect
			.element(item('one'))
			.toHaveAccessibleName(/^one - Press \((control|command) shift u\) for more actions\.$/);
		await expect
			.element(item('two'))
			.toHaveAccessibleName(/^Its name\. Press \((control|command) shift u\) for more actions\.$/);
		await expect.element(item('three')).toHaveAccessibleName('three');
	});

	it('are run by the keys where there is one, of the item with the focus only', async () => {
		const onAction = vi.fn();
		const add = [{ label: 'Add' }];
		await draw([{ id: 'src', actions: add, props: open, items: [{ id: 'one', actions: add }] }], {
			onAction
		});
		await focus('one');
		await press(shortcut);
		expect(onAction.mock.calls).toEqual([['Add one']]);
		await focus('src');
		await press('{Meta>}{Shift>}u{/Shift}{/Meta}');
		expect(onAction.mock.calls).toEqual([['Add one'], ['Add src']]);
	});

	it('are none where the list of them is empty', async () => {
		await draw([{ id: 'one', actions: [] }, 'two']);
		await focus('one');
		await press(shortcut);
		expect(document.querySelector('dialog')).toBeNull();
		expect(focused()).toBe('one');
	});

	it.each(['{Enter}', ' '])('are chosen from with the keys, and the key "%s"', async (key) => {
		const onAction = vi.fn();
		const onExpandedChange = vi.fn();
		await draw([{ id: 'src', actions: both, items: [{ id: 'one' }] }], {
			onAction: (label) => void onAction(label, focused()),
			onExpandedChange
		});
		await focus('src');
		await press(shortcut);
		const dialog = page.getByRole('dialog', { name: 'Supplemental actions' });
		await expect.element(dialog).toBeInTheDocument();
		const comments = dialog.getByRole('button', { name: 'Comments 3 items', exact: true });
		await expect.element(comments).toBeInTheDocument();
		dialog.getByRole('button', { name: /More/ }).element().focus();
		await press(key);
		expect(document.querySelector('dialog')).toBeNull();
		expect(onAction.mock.calls).toEqual([['More src', 'src']]);
		expect(onExpandedChange).not.toHaveBeenCalled();
		expect(focused()).toBe('src');
	});

	it('are left alone with Escape', async () => {
		const onAction = vi.fn();
		await draw([{ id: 'src', actions: both }], { onAction });
		await focus('src');
		await press(shortcut);
		await press('{Escape}');
		expect(document.querySelector('dialog')).toBeNull();
		expect(onAction).not.toHaveBeenCalled();
		expect(focused()).toBe('src');
	});
});

describe('A TreeView in right-to-left text', () => {
	const mirrored = () => getComputedStyle(chevron('src')).transform.startsWith('matrix(-1');

	it('is drawn the other way around', async () => {
		document.documentElement.dir = 'rtl';
		await draw([
			{ id: 'src', props: { ...open, current: true }, items: [{ id: 'one', leading: {} }] }
		]);
		expect(mirrored()).toBe(true);
		const [line, its] = [item('one').querySelector('.TreeViewItemLevelLine')!, row('one')].map(
			(element) => element.getBoundingClientRect()
		);
		expect(Math.round(line.right)).toBe(Math.round(its.right));
		const { borderLeftWidth, borderRightWidth } = getComputedStyle(
			item('one').querySelector('.TreeViewItemLevelLine')!
		);
		expect([borderLeftWidth, borderRightWidth]).toEqual(['1px', '0px']);
		expect(getComputedStyle(row('src'), '::after').right).toBe('-8px');
	});

	it("isn't where it is in left-to-right text of that", async () => {
		document.documentElement.dir = 'rtl';
		await draw(files);
		expect(mirrored()).toBe(true);
		item('src').closest<HTMLElement>('[role="tree"]')!.dir = 'ltr';
		expect(mirrored()).toBe(false);
	});
});

describe('A TreeView from the server', () => {
	it('is hydrated as it is', async () => {
		const warned = vi.spyOn(console, 'warn');
		const target = add('div');
		target.innerHTML = serverMarkup;
		const before = [...target.querySelectorAll('[role="treeitem"]')];
		const app = hydrate(TreeViewCase, { target, props: served });
		await tick();
		expect(warned).not.toHaveBeenCalled();
		expect([...target.querySelectorAll('[role="treeitem"]')]).toEqual(before);
		expect(shown()).toBe(
			'src v, -lib v, --deep, --deeper, -test >, -app.js, guides v, -start, none v, -No items found, closed'
		);
		expect(tabStops()).toEqual(['app.js']);
		await unmountApp(app);
	});
});
