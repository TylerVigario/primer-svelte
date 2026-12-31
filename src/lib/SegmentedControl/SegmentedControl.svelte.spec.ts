// @primer/react 38.50.0's tests of SegmentedControl (packages/react/src/SegmentedControl), and what the port
// does beyond them. The comparison with what Primer draws is in SegmentedControlPrimer.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, tick, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/SegmentedControl.server.txt?raw';
import { served, type ControlCase, type PartCase } from '../../testing/SegmentedControlMarkup.js';
import SegmentedControlButton from './SegmentedControlButton.svelte';
import SegmentedControlDivider from './SegmentedControlDivider.svelte';
import SegmentedControlPage from './SegmentedControlPage.test.svelte';
import SegmentedControlServed from './SegmentedControlServed.test.svelte';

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
	await page.viewport(width, height);
});

async function setWidth(width: number) {
	await page.viewport(width, 600);
	await expect.poll(() => window.innerWidth).toBe(width);
}

const named = { 'aria-label': 'File view' };
const texts = ['Preview', 'Raw', 'Blame'];
type Own = Record<string, unknown>;
const parts = (own: (text: string, index: number) => Own = () => ({}), among = texts): PartCase[] =>
	among.map((text, index) => ({ text, own: own(text, index) }));
const withValues = (among = texts) => parts((text) => ({ value: text.toLowerCase() }), among);

type Props = Partial<ControlCase> & { value?: string };
/** Draws a page with a control, of three segments unless it is given others. */
const draw = ({ own, ...props }: Props = {}) =>
	render(SegmentedControlPage, { parts: parts(), ...props, own: { ...named, ...own } });

const list = () => document.querySelector<HTMLElement>('[data-component="SegmentedControl"]')!;
const buttons = () => [...list().querySelectorAll('button')];
const labelOf = (button: Element) => button.querySelector('.Text')?.firstChild?.textContent ?? '';
const buttonOf = (text: string) => buttons().find((button) => labelOf(button) === text)!;
const press = (text: string) => {
	buttonOf(text).click();
	return tick();
};
/** The labels of the segments, with the selected one in brackets. */
const shown = () =>
	buttons()
		.map((button) => [labelOf(button), button.ariaPressed] as const)
		.map(([label, pressed]) => (pressed === 'true' ? `[${label}]` : label))
		.join(' ');
const bound = () => document.querySelector('output')!.textContent;

const menuButton = () =>
	document.querySelector<HTMLButtonElement>('[data-component="ActionMenu.Button"]')!;
const menu = () => document.querySelector<HTMLElement>('[role="menu"]');
const items = () => [...menu()!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
const itemOf = (text: string) => items().find((item) => item.textContent.includes(text))!;
const narrowMenu = { variant: { narrow: 'dropdown' } };

async function openMenu() {
	menuButton().click();
	await expect.poll(menu).not.toBeNull();
}

async function choose(text: string) {
	await openMenu();
	itemOf(text).click();
	await tick();
}

const isShown = (element: Element) => {
	const { width, height } = element.getBoundingClientRect();
	return width > 1 && height > 1 && element.checkVisibility();
};

describe('SegmentedControl', () => {
	it('is a list of toggle buttons, of which the first is selected', async () => {
		await draw();
		await expect.element(page.getByRole('list', { name: 'File view' })).toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Preview', pressed: true, exact: true }))
			.toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Raw', pressed: false, exact: true }))
			.toBeVisible();
		expect(shown()).toBe('[Preview] Raw Blame');
		expect(list().querySelectorAll('[data-selected]').length).toBe(1);
	});

	it('selects the segment that is pressed, by itself', async () => {
		await draw();
		await userEvent.click(page.getByRole('button', { name: 'Raw' }));
		expect(shown()).toBe('Preview [Raw] Blame');
		expect(buttonOf('Raw').parentElement).toHaveAttribute('data-selected');
		expect(list().querySelectorAll('[data-selected]').length).toBe(1);
	});

	it('is reached by Tab, button by button, and pressed by the keyboard', async () => {
		await draw();
		buttons()[0].focus();
		await userEvent.keyboard('{Tab}');
		if (server.browser !== 'webkit') expect(document.activeElement).toBe(buttonOf('Raw'));
		buttonOf('Raw').focus();
		await userEvent.keyboard('{Enter}');
		expect(shown()).toBe('Preview [Raw] Blame');
		buttonOf('Blame').focus();
		await userEvent.keyboard(' ');
		expect(shown()).toBe('Preview Raw [Blame]');
	});

	it('starts with the one that is selected by default', async () => {
		await draw({ parts: parts((text) => ({ defaultSelected: text === 'Blame' })) });
		expect(shown()).toBe('Preview Raw [Blame]');
		await press('Raw');
		expect(shown()).toBe('Preview [Raw] Blame');
	});

	it('calls onchange with the place of the segment, and then its own onclick', async () => {
		const calls: unknown[] = [];
		const onclick = (event: MouseEvent) => calls.push(event.type);
		await draw({
			own: { onchange: (index: number) => calls.push(index) },
			parts: [parts()[0], { divider: {} }, ...parts(() => ({ onclick })).slice(1)]
		});
		await press('Raw');
		await press('Blame');
		expect(calls).toEqual([1, 'click', 2, 'click']);
		expect(shown()).toBe('Preview Raw [Blame]');
	});

	it('says nothing of a press on the segment that is selected, but to its onclick', async () => {
		const [onchange, onclick] = [vi.fn(), vi.fn()];
		await draw({ own: { onchange }, parts: parts(() => ({ onclick })) });
		await press('Preview');
		expect(onchange).not.toHaveBeenCalled();
		expect(onclick).toHaveBeenCalledOnce();
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it.each([{ disabled: true }, { 'aria-disabled': true }, { 'aria-disabled': 'true' }])(
		'does nothing for a segment with %o, which the keyboard reaches',
		async (off) => {
			const [onchange, onclick] = [vi.fn(), vi.fn()];
			await draw({
				own: { onchange },
				parts: parts((text) => ({ onclick, ...(text === 'Raw' ? off : {}) }))
			});
			await press('Raw');
			expect(onchange).not.toHaveBeenCalled();
			expect(onclick).not.toHaveBeenCalled();
			expect(shown()).toBe('[Preview] Raw Blame');
			expect(buttonOf('Raw').ariaDisabled).toBe('true');
			buttonOf('Raw').focus();
			expect(document.activeElement).toBe(buttonOf('Raw'));
			expect(buttonOf('Blame').ariaDisabled).toBeNull();
		}
	);

	it('can have a disabled segment that is selected', async () => {
		await draw({ parts: parts((text) => ({ disabled: text === 'Preview' })) });
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it('warns of a control without a name', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const drawn = await draw({ own: { 'aria-label': undefined } });
		expect(warn).toHaveBeenCalledExactlyOnceWith(
			'Warning:',
			'Use the `aria-label` or `aria-labelledby` prop to provide an accessible label for assistive technologies'
		);
		await drawn.rerender({ own: { 'aria-labelledby': 'heading' } });
		expect(warn).toHaveBeenCalledOnce();
		await expect.element(page.getByRole('list', { name: 'Files' })).toBeVisible();
	});

	it.each([
		['SegmentedControl.Button', SegmentedControlButton],
		['SegmentedControl.Divider', SegmentedControlDivider]
	])('has %s inside it only', async (name, Part) => {
		await expect(render(Part, {})).rejects.toThrow(`${name} goes in a SegmentedControl.`);
	});

	it.each(['Button', 'IconButton'])(
		'says what it is, as a %s given another name too',
		async (kind) => {
			const own = { 'data-component': 'Mine' };
			await draw({ parts: [{ text: 'Raw', isIcon: kind === 'IconButton', own }] });
			expect(list().querySelector('li')!.dataset.component).toBe(`SegmentedControl.${kind}`);
		}
	);
});

describe('A SegmentedControl whose app has the say', () => {
	const having = (selected: string, own: Own = {}) =>
		texts.map((text) => ({ text, own: { selected: text === selected, ...own } }));
	const withValue = ({ text, own }: { text: string; own: Own }) => ({
		text,
		own: { ...own, value: text.toLowerCase() }
	});

	it.each([
		['with values', (selected: string) => having(selected).map(withValue)],
		['without', (selected: string) => having(selected)]
	])('changes as the app does what onchange asks, %s', async (_, having) => {
		const onchange = vi.fn();
		const { rerender } = await draw({ own: { onchange }, parts: having('Raw') });
		expect(shown()).toBe('Preview [Raw] Blame');
		await press('Blame');
		expect(onchange).toHaveBeenCalledExactlyOnceWith(2);
		expect(shown()).toBe('Preview [Raw] Blame');
		await rerender({ parts: having('Blame') });
		expect(shown()).toBe('Preview Raw [Blame]');
	});

	it('goes by what the app says from when that takes over', async () => {
		const { rerender } = await draw({ parts: having('Raw') });
		await press('Blame');
		await rerender({ own: { ...named, onchange: () => {} } });
		expect(shown()).toBe('Preview [Raw] Blame');
	});

	it('has its first segment selected where the app selects none', async () => {
		await draw({ own: { onchange: () => {} }, parts: having('None') });
		expect(shown()).toBe('[Preview] Raw Blame');
		await press('Raw');
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it('changes by itself without an onchange, until the app selects another', async () => {
		const { rerender } = await draw({ parts: having('Raw') });
		await press('Blame');
		expect(shown()).toBe('Preview Raw [Blame]');
		await rerender({ parts: having('Raw', { title: 'Its' }) });
		expect(shown()).toBe('Preview Raw [Blame]');
		await rerender({ parts: having('Preview') });
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it.each([
		['none of its segments is said to be selected', {}],
		['one can be selected by default', { selected: false, defaultSelected: false }]
	])('changes by itself with an onchange where %s', async (_, own) => {
		const onchange = vi.fn();
		await draw({ own: { onchange }, parts: parts(() => own) });
		await press('Raw');
		expect(shown()).toBe('Preview [Raw] Blame');
		expect(onchange).toHaveBeenCalledExactlyOnceWith(1);
	});
});

describe('The value of a SegmentedControl', () => {
	it('is that of the selected segment, both ways', async () => {
		const { rerender } = await draw({ parts: withValues(), value: 'raw' });
		expect(shown()).toBe('Preview [Raw] Blame');
		await press('Blame');
		expect(shown()).toBe('Preview Raw [Blame]');
		expect(bound()).toBe('blame');
		await rerender({ value: 'preview' });
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it.each([
		['the first', 'preview', () => ({})],
		['the one by default', 'raw', (text: string) => ({ defaultSelected: text === 'Raw' })],
		['the one the app selects', 'blame', (text: string) => ({ selected: text === 'Blame' })]
	])('is taken from %s where the app gives none', async (_, value, own) => {
		await draw({ parts: parts((text) => ({ value: text.toLowerCase(), ...own(text) })) });
		await expect.poll(bound).toBe(value);
	});

	it('is there before onchange is called', async () => {
		const seen: unknown[] = [];
		const onchange = (index: number) => {
			flushSync();
			seen.push(index, bound());
		};
		await draw({ own: { onchange }, parts: withValues(), value: 'preview' });
		await press('Raw');
		expect(seen).toEqual([1, 'raw']);
	});

	it('can go back to one that was pressed before', async () => {
		const { rerender } = await draw({ parts: withValues(), value: 'preview' });
		await press('Raw');
		await rerender({ value: 'blame' });
		expect(shown()).toBe('Preview Raw [Blame]');
		await rerender({ value: 'raw' });
		expect(shown()).toBe('Preview [Raw] Blame');
	});

	it('follows a selected that the app changes, where the app gives none', async () => {
		const having = (selected: string) =>
			parts((text) => ({ value: text.toLowerCase(), selected: text === selected }));
		const { rerender } = await draw({ parts: having('Raw') });
		await expect.poll(bound).toBe('raw');
		await rerender({ parts: having('Blame') });
		expect(shown()).toBe('Preview Raw [Blame]');
		expect(bound()).toBe('blame');
	});

	it('is kept by a segment that is drawn again', async () => {
		const { rerender } = await draw({ parts: withValues() });
		await press('Raw');
		await rerender({
			parts: ['Look', 'Source', 'Blame'].map((text, index) => ({
				text,
				own: { value: ['preview', 'raw', 'blame'][index] }
			}))
		});
		expect(shown()).toBe('Look [Source] Blame');
		expect(bound()).toBe('raw');
	});

	it('has the say over a selected of the segments', async () => {
		const onchange = vi.fn();
		await draw({
			own: { onchange },
			parts: parts((text) => ({ value: text.toLowerCase(), selected: text === 'Raw' })),
			value: 'blame'
		});
		expect(shown()).toBe('Preview Raw [Blame]');
		await press('Preview');
		expect(shown()).toBe('[Preview] Raw Blame');
		expect(bound()).toBe('preview');
	});

	it('selects none where no segment has it, until one does', async () => {
		const { rerender } = await draw({ parts: withValues(['Preview', 'Raw']), value: 'blame' });
		expect(shown()).toBe('Preview Raw');
		expect(bound()).toBe('blame');
		await rerender({ parts: withValues() });
		expect(shown()).toBe('Preview Raw [Blame]');
	});

	it('is the value of its button, which submits nothing', async () => {
		await draw({ parts: withValues() });
		expect(buttons().map((button) => [button.type, button.value])).toEqual(
			texts.map((text) => ['button', text.toLowerCase()])
		);
	});
});

describe('A SegmentedControl whose segments change', () => {
	it.each([
		['with values', withValues],
		['without', (among: string[]) => parts(undefined, among)]
	])('keeps the one that is selected, %s', async (_, having) => {
		const { rerender } = await draw({ parts: having(['Raw', 'Blame']) });
		await press('Blame');
		await rerender({ parts: having(['Preview', 'Raw', 'Blame', 'History']) });
		expect(shown()).toBe('Preview Raw [Blame] History');
		await rerender({ parts: having(['Blame', 'History', 'Raw']) });
		expect(shown()).toBe('[Blame] History Raw');
	});

	it('keeps the first too, which nobody selected', async () => {
		const { rerender } = await draw({ parts: parts(undefined, ['Raw', 'Blame']) });
		await rerender({ parts: parts(undefined, ['Preview', 'Raw', 'Blame']) });
		expect(shown()).toBe('Preview [Raw] Blame');
	});

	it.each([
		['with values', withValues, 'preview'],
		['without', (among: string[]) => parts(undefined, among), 'none']
	])('selects the first as the selected one goes, %s', async (_, having, value) => {
		const { rerender } = await draw({ parts: having(texts) });
		await press('Blame');
		await rerender({ parts: having(['Preview', 'Raw']) });
		expect(shown()).toBe('[Preview] Raw');
		expect(bound()).toBe(value);
	});

	it('calls onchange with the place that a segment has by then', async () => {
		const onchange = vi.fn();
		const { rerender } = await draw({ own: { onchange }, parts: parts(undefined, ['Raw']) });
		await rerender({ parts: parts(undefined, ['Blame', 'Preview', 'Raw']) });
		await press('Preview');
		expect(onchange).toHaveBeenLastCalledWith(1);
		await rerender({ parts: parts(undefined, ['Raw', 'Preview', 'Blame']) });
		await press('Raw');
		expect(onchange).toHaveBeenLastCalledWith(0);
	});
});

describe('The menu of a SegmentedControl', () => {
	const visuals = parts().map((part) => ({ ...part, visual: true }));

	beforeEach(() => setWidth(500));

	it('takes the place of the segments, with a button that has the selected one', async () => {
		await draw({ own: narrowMenu, parts: visuals });
		expect(isShown(list())).toBe(false);
		expect(isShown(menuButton())).toBe(true);
		await expect.element(page.getByRole('button')).toHaveLength(3);
		await expect
			.element(page.getByRole('button', { name: 'Preview, File view', exact: true }))
			.toHaveAttribute('aria-haspopup', 'true');
		expect(menuButton().querySelector('.octicon-eye')).not.toBeNull();
		await setWidth(1000);
		expect(isShown(list())).toBe(true);
		expect(isShown(menuButton())).toBe(false);
	});

	it('is named by what names the control', async () => {
		await draw({ own: { ...narrowMenu, 'aria-label': undefined, 'aria-labelledby': 'heading' } });
		const button = page.getByRole('button', { name: 'Preview Files', exact: true });
		await expect.element(button).toBeVisible();
		await openMenu();
		await expect.element(page.getByRole('menu', { name: 'Files', exact: true })).toBeVisible();
	});

	it('is named once by a control that is named in two ways', async () => {
		await draw({ own: { ...narrowMenu, 'aria-labelledby': 'heading' } });
		const button = page.getByRole('button', { name: 'Preview Files', exact: true });
		await expect.element(button).toBeVisible();
		expect(menuButton().textContent.trim()).toBe('Preview');
	});

	it('is named by the control alone while no segment is selected', async () => {
		await draw({ own: narrowMenu, parts: withValues(), value: 'other' });
		const button = page.getByRole('button', { name: 'File view', exact: true });
		await expect.element(button).toBeVisible();
	});

	it('is named by its text in a control without a name', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw({ own: { ...narrowMenu, 'aria-label': undefined } });
		expect(menuButton()).not.toHaveAttribute('aria-labelledby');
		await expect.element(page.getByRole('button', { name: 'Preview', exact: true })).toBeVisible();
	});

	it('selects the one that is chosen in it', async () => {
		const calls: unknown[] = [];
		const onclick = () => calls.push('click');
		await draw({
			own: { ...narrowMenu, onchange: (index: number) => calls.push(index) },
			parts: parts((text) => ({ value: text.toLowerCase(), onclick }))
		});
		await openMenu();
		await expect.element(page.getByRole('menu', { name: 'Preview, File view' })).toBeVisible();
		expect(items().map((item) => item.ariaChecked)).toEqual(['true', 'false', 'false']);
		itemOf('Blame').click();
		await tick();
		expect(calls).toEqual([2, 'click']);
		expect(bound()).toBe('blame');
		expect(shown()).toBe('Preview Raw [Blame]');
		await expect
			.element(page.getByRole('button', { name: 'Blame, File view', exact: true }))
			.toHaveFocus();
		await expect.poll(menu).toBeNull();
		await openMenu();
		expect(items().map((item) => item.ariaChecked)).toEqual(['false', 'false', 'true']);
	});

	it('is worked by the keyboard, letters included', async () => {
		await draw({ own: narrowMenu, parts: visuals });
		menuButton().focus();
		await userEvent.keyboard('{Enter}');
		await expect.poll(menu).not.toBeNull();
		await expect.poll(() => document.activeElement).toBe(itemOf('Preview'));
		await userEvent.keyboard('r');
		expect(document.activeElement).toBe(itemOf('Raw'));
		await userEvent.keyboard('{Enter}');
		expect(shown()).toBe('Preview [Raw] Blame');
	});

	it('leaves the choice to the app where it has the say', async () => {
		const onchange = vi.fn();
		await draw({
			own: { ...narrowMenu, onchange },
			parts: parts((text) => ({ selected: text === 'Raw' }))
		});
		await choose('Blame');
		expect(onchange).toHaveBeenCalledExactlyOnceWith(2);
		expect(menuButton().textContent).toContain('Raw');
	});

	it.each([{ disabled: true }, { 'aria-disabled': 'true' }])(
		"doesn't select a segment with %o",
		async (off) => {
			const [onchange, onclick] = [vi.fn(), vi.fn()];
			await draw({
				own: { ...narrowMenu, onchange },
				parts: parts((text) => ({ onclick, ...(text === 'Raw' ? off : {}) }))
			});
			await choose('Raw');
			expect(itemOf('Raw').ariaDisabled).toBe('true');
			expect(onchange).not.toHaveBeenCalled();
			expect(onclick).not.toHaveBeenCalled();
			expect(shown()).toBe('[Preview] Raw Blame');
		}
	);

	it('has the counts of the segments, and their dividers', async () => {
		await draw({
			own: narrowMenu,
			parts: [...parts((_, index) => ({ count: index * 5 })), { divider: {} }]
		});
		await openMenu();
		const counts = items().map((item) => item.querySelector('.CounterLabel')?.textContent);
		expect(counts).toEqual(['0', '5', '10']);
		await expect
			.element(page.getByRole('menuitemradio', { name: 'Raw (5)', exact: true }))
			.toBeVisible();
		expect(menu()!.querySelectorAll('[data-component="ActionList.Divider"]').length).toBe(1);
	});

	it('has the names of icons', async () => {
		await draw({
			own: narrowMenu,
			parts: parts((text) => ({ description: `About ${text}` })).map((part) => ({
				...part,
				isIcon: true
			}))
		});
		await expect
			.element(page.getByRole('button', { name: 'Preview, File view', exact: true }))
			.toBeVisible();
		await openMenu();
		expect(items().map((item) => item.textContent.trim())).toEqual(texts);
		expect(items()[0].querySelector('.octicon-eye')).not.toBeNull();
	});

	it('has its action last, which leaves it open', async () => {
		const onclick = vi.fn();
		await draw({ own: narrowMenu, action: { label: 'Add view', onclick } });
		expect(isShown(document.querySelector('.InlineAction')!)).toBe(false);
		await openMenu();
		expect(items().map((item) => item.role)).toEqual([
			...Array.from({ length: 3 }, () => 'menuitemradio'),
			'menuitem'
		]);
		expect(itemOf('Add view').querySelector('.octicon-plus')).not.toBeNull();
		itemOf('Add view').click();
		await tick();
		expect(onclick).toHaveBeenCalledExactlyOnceWith();
		expect(menu()).not.toBeNull();
		expect(shown()).toBe('[Preview] Raw Blame');
	});

	it.each([{ disabled: true }, { loading: true }])('has its action with %o', async (state) => {
		const onclick = vi.fn();
		await draw({ own: narrowMenu, action: { label: 'Add view', onclick, ...state } });
		await openMenu();
		itemOf('Add view').click();
		expect(onclick).not.toHaveBeenCalled();
	});

	it.each([
		['small', 28],
		['medium', 32]
	])('has a button as high as the segments of a %s control', async (size, height) => {
		await draw({ own: { ...narrowMenu, size } });
		expect(menuButton().getBoundingClientRect().height).toBe(height);
		await setWidth(1000);
		expect(list().getBoundingClientRect().height).toBe(height);
	});

	it('closes as the page gets room for the segments, and leaves the focus to them', async () => {
		await draw({ own: narrowMenu, parts: withValues(), value: 'raw' });
		await openMenu();
		await setWidth(1000);
		await expect.poll(menu).toBeNull();
		await expect.poll(() => document.activeElement).toBe(buttonOf('Raw'));
		// It isn't open as the page is narrow again.
		await setWidth(500);
		await expect.poll(() => document.activeElement).toBe(menuButton());
		expect(menu()).toBeNull();
	});

	it.each([
		['after', () => {}],
		// Browsers do so by themselves on a page that isn't a test's.
		[
			'before',
			() => isShown(document.activeElement!) || (document.activeElement as HTMLElement).blur()
		]
	])('hands the focus on, where the browser drops it %s the page hears of it', async (_, drop) => {
		window.addEventListener('resize', drop);
		onTestFinished(() => window.removeEventListener('resize', drop));
		await draw({ own: narrowMenu, action: { label: 'Add view' } });
		menuButton().focus();
		await setWidth(1000);
		await expect.poll(() => document.activeElement).toBe(buttonOf('Preview'));
		document.querySelector<HTMLElement>('.InlineAction button')!.focus();
		await setWidth(500);
		await expect.poll(() => document.activeElement).toBe(menuButton());
	});

	it.each(['Before', 'After'])('leaves the focus where it is, on %s', async (name) => {
		await draw({ own: narrowMenu });
		const button = page.getByRole('button', { name }).element() as HTMLElement;
		button.focus();
		for (const width of [1000, 500, 1000]) {
			await setWidth(width);
			await new Promise((resolve) => requestAnimationFrame(resolve));
			expect(document.activeElement).toBe(button);
		}
	});

	it('leaves the focus where it is when that was taken off a segment before', async () => {
		await draw({ own: narrowMenu });
		await setWidth(1000);
		buttonOf('Raw').focus();
		buttonOf('Raw').blur();
		for (const width of [500, 1000]) {
			await setWidth(width);
			await new Promise((resolve) => requestAnimationFrame(resolve));
			expect(document.activeElement).toBe(document.body);
		}
	});
});

describe('A SegmentedControl on pages of any width', () => {
	const visuals = parts().map((part) => ({ ...part, visual: true }));
	const text = () => buttons()[0].querySelector('.Text')!;

	const ranges = [
		['narrow', 500],
		['regular', 1000],
		['wide', 1500]
	] as const;

	it.each(ranges)('keeps the names of segments with hidden labels, %s', async (range, width) => {
		await setWidth(width);
		await draw({ own: { variant: { [range]: 'hideLabels' } }, parts: visuals });
		expect(isShown(text())).toBe(false);
		const hidden = getComputedStyle(text());
		expect([hidden.position, hidden.width, hidden.height]).toEqual(['absolute', '1px', '1px']);
		expect([hidden.overflow, hidden.clipPath]).toEqual(['hidden', 'inset(50%)']);
		expect(hidden.whiteSpace).toBe('nowrap');
		for (const name of texts)
			await expect.element(page.getByRole('button', { name, exact: true })).toBeVisible();
		const [icon, segment] = ['svg', '.Content'].map((part) =>
			buttons()[0].querySelector(part)!.getBoundingClientRect()
		);
		expect(icon.left - segment.left).toBeCloseTo(segment.right - icon.right, 1);
		await setWidth(range === 'regular' ? 500 : 1000);
		expect(isShown(text())).toBe(true);
	});

	const looks = () =>
		[
			...(isShown(list()) ? ['row'] : []),
			...(document.querySelector('.DropdownContainer') && isShown(menuButton()) ? ['menu'] : []),
			...(isShown(list()) && isShown(text()) ? ['labels'] : []),
			...(getComputedStyle(list()).borderTopWidth === '0px' ? ['subtle'] : [])
		].join(' ');

	it.each([
		[{ narrow: 'dropdown' }, ['menu', 'row labels', 'row labels']],
		[{ regular: 'dropdown' }, ['row labels', 'menu', 'menu']],
		[{ regular: 'dropdown', wide: 'default' }, ['row labels', 'menu', 'row labels']],
		[{ wide: 'dropdown' }, ['row labels', 'row labels', 'menu']],
		[{ regular: 'hideLabels' }, ['row labels', 'row', 'row']],
		[{ regular: 'hideLabels', wide: 'default' }, ['row labels', 'row', 'row labels']],
		[{ regular: 'hideLabels', wide: 'dropdown' }, ['row labels', 'row', 'menu']],
		[{ regular: 'subtle' }, ['row labels', 'row labels subtle', 'row labels subtle']],
		[{ regular: 'subtle', wide: 'default' }, ['row labels', 'row labels subtle', 'row labels']],
		[{ narrow: 'subtle', wide: 'subtle' }, ['row labels subtle', 'row labels', 'row labels subtle']]
	])('has the variant %o', async (variant, wanted) => {
		await draw({ own: { variant }, parts: visuals, action: { label: 'Add view' } });
		const seen = [];
		for (const width of [500, 1000, 1500]) {
			await setWidth(width);
			seen.push(looks());
			// The action is in the menu where there is one.
			expect(isShown(document.querySelector('.InlineAction')!)).toBe(isShown(list()));
		}
		expect(seen).toEqual(wanted);
	});

	it.each([
		[{ narrow: true }, [true, false, false]],
		[{ regular: true }, [false, true, true]],
		[{ regular: true, wide: false }, [false, true, false]],
		[{ narrow: true, regular: false, wide: true }, [true, false, true]]
	])('has the full width with %o', async (fullWidth, wanted) => {
		await draw({ own: { fullWidth }, action: { label: 'Add view' } });
		const seen = [];
		for (const width of [500, 1000, 1500]) {
			await setWidth(width);
			const { width: its } = document.querySelector('.DropdownGroup')!.getBoundingClientRect();
			expect(list().getBoundingClientRect().width > 400).toBe(its > 400);
			seen.push(its > width - 50);
		}
		expect(seen).toEqual(wanted);
	});

	it.each([['any', 1000] as const, ...ranges])(
		'fills a row that it is in, and its icons their segments: %s',
		async (range, width) => {
			await setWidth(width);
			const fullWidth = range === 'any' ? true : { [range]: true };
			await draw({ own: { fullWidth }, parts: parts().map((part) => ({ ...part, isIcon: true })) });
			const row = list().parentElement!;
			row.style.display = 'flex';
			for (const other of row.children) (other as HTMLElement).hidden = other !== list();
			expect(list().getBoundingClientRect().width).toBeCloseTo(row.clientWidth, 0);
			for (const button of buttons()) {
				const item = button.closest('li')!.getBoundingClientRect();
				expect(item.width).toBeGreaterThan(100);
				expect(button.getBoundingClientRect().width).toBeCloseTo(item.width, 0);
			}
		}
	);

	it.each([['any', 1000] as const, ...ranges])(
		'has its dividers where it is subtle: %s',
		async (range, width) => {
			await setWidth(width);
			const { rerender } = await draw({
				own: { variant: range === 'any' ? 'subtle' : { [range]: 'subtle' } },
				parts: [{ text: 'Raw' }, { divider: {} }, { text: 'Blame' }]
			});
			const divider = list().children[1];
			expect(divider.getBoundingClientRect().width).toBe(1);
			await rerender({ own: named });
			expect(divider.getBoundingClientRect().width).toBe(0);
		}
	);
});

describe('How a SegmentedControl looks', () => {
	const visuals = parts((_, index) => ({ count: index })).map((part) => ({
		...part,
		visual: true
	}));

	it('is as wide whichever is selected', async () => {
		await draw({ parts: parts(undefined, ['Wide words', 'Wider words', 'The widest words']) });
		const { width } = list().getBoundingClientRect();
		await press('The widest words');
		expect(list().getBoundingClientRect().width).toBeCloseTo(width, 1);
	});

	it('mirrors itself in right-to-left text', async () => {
		await draw({ parts: visuals });
		const places = () => {
			const from = list().getBoundingClientRect();
			return [...list().querySelectorAll('.Item, .LeadingIcon, .Text, .Counter')].map((element) => {
				const { left, right } = element.getBoundingClientRect();
				const line = getComputedStyle(element, '::after');
				return { left: left - from.left, right: from.right - right, line: [line.left, line.right] };
			});
		};
		const before = places();
		document.documentElement.dir = 'rtl';
		for (const [index, { left, right, line }] of places().entries()) {
			expect(left).toBeCloseTo(before[index].right, 0);
			expect(right).toBeCloseTo(before[index].left, 0);
			if (line[0] !== 'auto') {
				expect(parseFloat(line[0])).toBeCloseTo(parseFloat(before[index].line[1]), 0);
			}
		}
	});

	/** Where what is behind the selected segment is, and where that segment is. */
	function knob() {
		const from = list().getBoundingClientRect();
		const content = list().querySelector('[aria-pressed="true"] .Content')!.getBoundingClientRect();
		const { left } = getComputedStyle(list(), '::before');
		return [left, `${content.left - from.left - 1}px`].map((place) =>
			Math.round(parseFloat(place))
		);
	}
	const nextFrame = () =>
		new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

	it('slides to the segment that is selected', async () => {
		await draw();
		await nextFrame();
		const [start] = knob();
		await press('Blame');
		await nextFrame();
		const [now, wanted] = knob();
		expect(wanted).toBeGreaterThan(start);
		if (server.browser === 'chromium') expect(now).toBeLessThan(wanted);
		await expect.poll(() => knob()[0]).toBe(wanted);
	});

	it('is at the segment at once as another is added before it', async () => {
		const { rerender } = await draw({ parts: parts(undefined, ['Raw', 'Blame']) });
		await press('Blame');
		await expect.poll(() => knob()[0] - knob()[1]).toBe(0);
		const [start] = knob();
		await rerender({ parts: parts() });
		await nextFrame();
		const [now, wanted] = knob();
		expect(wanted).toBeGreaterThan(start);
		expect(now).toBe(wanted);
		expect(list()).not.toHaveAttribute('data-disable-knob-transition');
	});

	it.runIf(server.browser === 'chromium').each([
		['default', 1000],
		['subtle', 1000],
		[{ narrow: 'subtle' }, 500],
		[{ regular: 'subtle', wide: 'default' }, 1000],
		[{ wide: 'subtle' }, 1500]
	])('shows which one is selected in forced colors: %o', async (variant, width) => {
		await setWidth(width);
		await draw({ own: { variant } });
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'forced-colors', value: 'active' }]
		});
		try {
			const content = getComputedStyle(buttonOf('Preview').querySelector('.Content')!);
			const behind = getComputedStyle(list(), '::before');
			const lines =
				variant !== 'default'
					? [content.outlineStyle, content.outlineWidth, content.outlineColor]
					: [behind.borderTopStyle, behind.borderTopWidth, behind.borderTopColor];
			expect(lines.slice(0, 2)).toEqual(['solid', '1px']);
			expect(lines[2]).not.toMatch(/^rgba\(.*, 0\)$/);
			if (variant !== 'default') expect(content.outlineOffset).toBe('-1px');
			const other = getComputedStyle(buttonOf('Raw').querySelector('.Content')!);
			expect(other.outlineStyle).toBe('none');
		} finally {
			await cdp().send('Emulation.setEmulatedMedia', { features: [] });
		}
	});

	it.runIf(server.browser === 'chromium')('is easier to press by touch', async () => {
		await draw({ own: { size: 'small' } });
		list().style.marginBlock = '20px';
		await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: true });
		try {
			expect(matchMedia('(pointer: coarse)').matches).toBe(true);
			const button = buttonOf('Raw');
			const { left, right, top, bottom } = button.getBoundingClientRect();
			// An area 44 pixels high, around a button of 28.
			for (const x of [left + 1, right - 1]) {
				for (const y of [top - 7, bottom + 7]) expect(document.elementFromPoint(x, y)).toBe(button);
				for (const y of [top - 10, bottom + 10])
					expect(document.elementFromPoint(x, y)).not.toBe(button);
			}
		} finally {
			await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: false });
		}
	});

	it('has a ring around the focus for the keyboard, and none for the mouse', async () => {
		await draw();
		const outline = () => getComputedStyle(buttonOf('Raw')).outlineColor;
		await userEvent.click(buttonOf('Raw'));
		// Safari doesn't give the focus to a button that is clicked.
		if (server.browser === 'chromium') expect(document.activeElement).toBe(buttonOf('Raw'));
		if (document.activeElement === buttonOf('Raw')) expect(outline()).toBe('rgba(0, 0, 0, 0)');
		buttonOf('Raw').blur();
		await userEvent.keyboard('{F8}');
		buttonOf('Raw').focus();
		expect(outline()).toMatch(/^rgb\(/);
	});

	it('has each label once in text that is copied from the page', async () => {
		await draw();
		const copy = getComputedStyle(buttonOf('Raw').querySelector('.BoldCopy')!);
		expect(copy.userSelect || copy.webkitUserSelect).toBe('none');
	});

	it('has a background for the selected one in a browser without anchors', async () => {
		await draw();
		const others = [...document.styleSheets]
			.flatMap((sheet) => [...sheet.cssRules])
			.flatMap((rule) => supportsRules(rule));
		expect(others.length).toBe(2);
		const before = getComputedStyle(buttonOf('Preview').querySelector('.Content')!);
		expect(before.backgroundColor).toBe('rgba(0, 0, 0, 0)');
		add('style', document.head).textContent = others.join('\n');
		const colorOf = (color: string) => {
			const probe = add('span');
			probe.style.color = `var(${color})`;
			return getComputedStyle(probe).color;
		};
		for (const animation of document.getAnimations()) animation.finish();
		const { backgroundColor, borderTopColor, borderTopLeftRadius } = getComputedStyle(
			buttonOf('Preview').querySelector('.Content')!
		);
		expect(borderTopLeftRadius).toBe(getComputedStyle(list()).borderTopLeftRadius);
		expect(backgroundColor).toBe(colorOf('--controlKnob-bgColor-rest'));
		expect(borderTopColor).toBe(colorOf('--controlKnob-borderColor-rest'));
		const other = getComputedStyle(buttonOf('Raw').querySelector('.Content')!);
		expect(other.backgroundColor).toBe('rgba(0, 0, 0, 0)');
	});

	/** What SegmentedControl's stylesheet has for a browser without anchors, as rules for any. */
	function supportsRules(rule: CSSRule, selector = ''): string[] {
		if (rule instanceof CSSSupportsRule && rule.conditionText.startsWith('not (anchor-name')) {
			return [`${selector} { ${[...rule.cssRules].map((inner) => inner.cssText).join(' ')} }`];
		}
		if (!('cssRules' in rule)) return [];
		const own =
			rule instanceof CSSStyleRule ? rule.selectorText.replaceAll('&', selector) : selector;
		return [...(rule as CSSGroupingRule).cssRules].flatMap((inner) => supportsRules(inner, own));
	}
});

describe('The action of a SegmentedControl', () => {
	it('is beside the segments', async () => {
		const onclick = vi.fn();
		await draw({ action: { label: 'Add view', onclick } });
		await userEvent.click(page.getByRole('button', { name: 'Add view', exact: true }));
		expect(onclick).toHaveBeenCalledExactlyOnceWith();
		expect(list().contains(document.querySelector('.ActionItem'))).toBe(false);
	});

	it.each([{ disabled: true }, { loading: true }])('does nothing with %o', async (state) => {
		const onclick = vi.fn();
		await draw({ action: { label: 'Add view', onclick, ...state } });
		document.querySelector<HTMLElement>('.ActionItem button')!.click();
		expect(onclick).not.toHaveBeenCalled();
	});
});

describe('A SegmentedControl of icons', () => {
	const icons = (own?: Own) => parts(() => own ?? {}).map((part) => ({ ...part, isIcon: true }));
	const tooltip = () =>
		document.querySelector<HTMLElement>('[data-component="Tooltip"]:popover-open');

	it('names them by their tooltips', async () => {
		await draw({ parts: icons() });
		const button = page.getByRole('button', { name: 'Raw', exact: true });
		await userEvent.hover(button);
		await expect.poll(() => tooltip()?.textContent.trim()).toBe('Raw');
		await userEvent.click(button);
		await expect.element(button).toHaveAttribute('aria-pressed', 'true');
	});

	it('describes them by their tooltips where they have a description', async () => {
		await draw({ parts: icons({ description: 'What it is', 'aria-describedby': 'heading' }) });
		const button = page.getByRole('button', { name: 'Raw', exact: true });
		await expect.element(button).toHaveAccessibleDescription('Files What it is');
		await userEvent.hover(button);
		await expect.poll(() => tooltip()?.textContent.trim()).toBe('What it is');
	});

	it('has the attributes of each on its button, and its class on its list item', async () => {
		await draw({
			parts: icons({ id: 'its', class: 'its', 'data-x': 'x', defaultSelected: false })
		});
		const [button] = buttons();
		expect([button.id, button.dataset.x]).toEqual(['its', 'x']);
		expect(button).not.toHaveClass('its');
		expect(button.parentElement!.closest('li')).toHaveClass('its');
		expect(button.getAttributeNames().join()).not.toMatch(/default/i);
	});
});

describe('A SegmentedControl from the server', () => {
	it('hydrates without changing its elements, and works', async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const drawn = [...target.querySelectorAll('*')];
		const states = () =>
			[...target.querySelectorAll('ul')].map((list) =>
				[...list.querySelectorAll('button')].map((button) => button.ariaPressed)
			);
		const before = states();
		const app = hydrate(SegmentedControlServed, {
			target,
			props: { controls: Object.values(served) }
		});
		expect([...target.querySelectorAll('*')]).toEqual(drawn);
		await tick();
		expect(states()).toEqual(before);
		target.querySelectorAll('button')[1].click();
		await tick();
		expect(states()[0]).toEqual(['false', 'true', 'false']);
		await unmountApp(app);
	});

	it('has the selected segment in the button of its menu', () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const texts = [...target.querySelectorAll('.DropdownContainer button')].map((button) =>
			button.textContent.trim().replace(/\s+/g, ' ')
		);
		expect(texts).toEqual(['Raw Raw, File view']);
	});
});
