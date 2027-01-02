// The ref of every component whose Primer component takes one, and of an icon: @primer/react
// 38.50.0's own tests of refs (in packages/react/src, Checkbox/Checkbox.test.tsx and
// PageHeader/PageHeader.test.tsx), whose callback ref is a function binding here, for every
// component, and tests of what Svelte adds.
import { createRawSnippet } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	ActionList,
	Avatar,
	Banner,
	BranchName,
	Button,
	ButtonGroup,
	Checkbox,
	ConfirmationDialog,
	CounterLabel,
	Details,
	Dialog,
	FormControl,
	Heading,
	IconButton,
	Label,
	Link,
	LinkButton,
	NavList,
	PageHeader,
	PageLayout,
	Popover,
	ProgressBar,
	Radio,
	RelativeTime,
	Select,
	SkeletonBox,
	SplitPageLayout,
	Stack,
	StateLabel,
	SubNav,
	Text,
	Textarea,
	TextInput,
	Timeline,
	Token,
	Truncate
} from './index.js';
import { SkeletonAvatar, SkeletonText } from './experimental/index.js';
import type { AnyComponent } from '../testing/AnyComponent.js';
import RefOf from './RefOf.test.svelte';
import Refs from './Refs.test.svelte';

type Told = Record<string, Element | null | undefined>;

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));
const label = html('<label>Label</label>');
const icon = html('<svg></svg>');
const summary = html('<summary>Summary</summary>');

// A component as RefOf takes it. Its own type goes, as a list of them all is a union too complex for
// TypeScript.
const any = (component: unknown) => component as AnyComponent;

// Each component, what it needs to draw without a warning, the element Primer's ref gives, and its
// data-component.
const components: [string, AnyComponent, Record<string, unknown>, typeof Element, string][] = [
	['ActionList', any(ActionList), {}, HTMLUListElement, 'ActionList'],
	[
		'ActionList.Heading',
		any(ActionList.Heading),
		{ as: 'h2' },
		HTMLHeadingElement,
		'ActionList.Heading'
	],
	[
		'ActionList.Item',
		any(ActionList.Item),
		{ 'data-component': 'Item' },
		HTMLButtonElement,
		'Item'
	],
	[
		'an inactive ActionList.Item',
		any(ActionList.Item),
		{ inactiveText: 'Not now' },
		HTMLLIElement,
		'ActionList.Item'
	],
	['ActionList.LinkItem', any(ActionList.LinkItem), {}, HTMLAnchorElement, 'Link'],
	[
		'ActionList.TrailingAction',
		any(ActionList.TrailingAction),
		{ label: 'Pin' },
		HTMLButtonElement,
		'Button'
	],
	['Avatar', any(Avatar), { src: 'data:,' }, HTMLImageElement, 'Avatar'],
	['Banner', any(Banner), { title: 'Saved' }, HTMLElement, 'Banner'],
	[
		'Banner.PrimaryAction',
		any(Banner.PrimaryAction),
		{},
		HTMLButtonElement,
		'Banner.PrimaryAction'
	],
	[
		'Banner.SecondaryAction',
		any(Banner.SecondaryAction),
		{},
		HTMLButtonElement,
		'Banner.SecondaryAction'
	],
	['BranchName', any(BranchName), {}, HTMLAnchorElement, 'BranchName'],
	['Button', any(Button), {}, HTMLButtonElement, 'Button'],
	['ButtonGroup', any(ButtonGroup), {}, HTMLDivElement, 'ButtonGroup'],
	['Checkbox', any(Checkbox), {}, HTMLInputElement, 'Checkbox'],
	[
		'ConfirmationDialog',
		any(ConfirmationDialog),
		{ title: 'Delete it?', onClose: () => {} },
		HTMLDialogElement,
		'ConfirmationDialog'
	],
	['CounterLabel', any(CounterLabel), {}, HTMLSpanElement, 'CounterLabel'],
	['Details', any(Details), { children: summary }, HTMLDetailsElement, 'Details'],
	['Dialog', any(Dialog), { onClose: () => {} }, HTMLDialogElement, 'Dialog'],
	['Dialog.Header', any(Dialog.Header), {}, HTMLDivElement, 'Dialog.Header'],
	['Dialog.Title', any(Dialog.Title), {}, HTMLHeadingElement, 'Dialog.Title'],
	['Dialog.Subtitle', any(Dialog.Subtitle), {}, HTMLHeadingElement, 'Dialog.Subtitle'],
	['Dialog.Body', any(Dialog.Body), {}, HTMLDivElement, 'Dialog.Body'],
	['Dialog.Footer', any(Dialog.Footer), {}, HTMLDivElement, 'Dialog.Footer'],
	['Dialog.CloseButton', any(Dialog.CloseButton), {}, HTMLButtonElement, 'Dialog.CloseButton'],
	['FormControl', any(FormControl), { label }, HTMLDivElement, 'FormControl'],
	['Heading', any(Heading), {}, HTMLHeadingElement, 'Heading'],
	['IconButton', any(IconButton), { icon, 'aria-label': 'Icon' }, HTMLButtonElement, 'IconButton'],
	['Label', any(Label), {}, HTMLSpanElement, 'Label'],
	['Link', any(Link), {}, HTMLAnchorElement, 'Link'],
	['LinkButton', any(LinkButton), {}, HTMLAnchorElement, 'LinkButton'],
	['NavList', any(NavList), {}, HTMLElement, 'NavList'],
	['NavList.Item', any(NavList.Item), {}, HTMLAnchorElement, 'NavList.Item'],
	[
		'a NavList.Item with a SubNav',
		any(NavList.Item),
		{ subNav: html('<ul></ul>') },
		HTMLButtonElement,
		'NavList.Item'
	],
	[
		'NavList.GroupExpand',
		any(NavList.GroupExpand),
		{ items: [{ text: 'One' }], 'data-component': 'More' },
		HTMLButtonElement,
		'More'
	],
	['PageHeader', any(PageHeader), {}, HTMLDivElement, 'PageHeader'],
	['ParentLink', any(PageHeader.ParentLink), {}, HTMLAnchorElement, 'PageHeader.ParentLink'],
	['Title', any(PageHeader.Title), {}, HTMLHeadingElement, 'PH_Title'],
	['TitleArea', any(PageHeader.TitleArea), {}, HTMLDivElement, 'TitleArea'],
	['PageLayout.Pane', any(PageLayout.Pane), {}, HTMLDivElement, 'PageLayout.Pane'],
	['PageLayout.Sidebar', any(PageLayout.Sidebar), {}, HTMLDivElement, 'PageLayout.Sidebar'],
	['Popover', any(Popover), {}, HTMLDivElement, 'Popover'],
	['ProgressBar', any(ProgressBar), {}, HTMLSpanElement, 'ProgressBar'],
	['ProgressBar.Item', any(ProgressBar.Item), {}, HTMLSpanElement, 'ProgressBar.Item'],
	['Radio', any(Radio), { name: 'radio', value: 'one' }, HTMLInputElement, 'Radio'],
	['RelativeTime', any(RelativeTime), {}, HTMLTimeElement, 'RelativeTime'],
	['Select', any(Select), {}, HTMLSelectElement, 'Select'],
	['SkeletonAvatar', any(SkeletonAvatar), {}, HTMLDivElement, 'SkeletonAvatar'],
	['SkeletonBox', any(SkeletonBox), {}, HTMLDivElement, 'SkeletonBox'],
	['SkeletonText', any(SkeletonText), {}, HTMLDivElement, 'SkeletonText'],
	['Stack', any(Stack), {}, HTMLDivElement, 'Stack'],
	['Stack.Item', any(Stack.Item), {}, HTMLDivElement, 'StackItem'],
	['StateLabel', any(StateLabel), { status: 'open' }, HTMLSpanElement, 'StateLabel'],
	['SplitPageLayout.Pane', any(SplitPageLayout.Pane), {}, HTMLDivElement, 'SplitPageLayout.Pane'],
	[
		'SplitPageLayout.Sidebar',
		any(SplitPageLayout.Sidebar),
		{},
		HTMLDivElement,
		'SplitPageLayout.Sidebar'
	],
	['SubNav', any(SubNav), {}, HTMLElement, 'SubNav'],
	['SubNav.Link', any(SubNav.Link), {}, HTMLAnchorElement, 'SubNav.Link'],
	['SubNav.Links', any(SubNav.Links), {}, HTMLDivElement, 'SubNav.Links'],
	['Text', any(Text), {}, HTMLSpanElement, 'Text'],
	['Textarea', any(Textarea), {}, HTMLTextAreaElement, 'Textarea'],
	['TextInput', any(TextInput), { 'data-component': 'Input' }, HTMLInputElement, 'Input'],
	[
		'TextInput.Action',
		any(TextInput.Action),
		{ icon, 'aria-label': 'Icon' },
		HTMLButtonElement,
		'IconButton'
	],
	['Timeline', any(Timeline), { 'data-component': 'Part' }, HTMLOListElement, 'Part'],
	['Timeline.Item', any(Timeline.Item), { 'data-component': 'Part' }, HTMLLIElement, 'Part'],
	['Timeline.Avatar', any(Timeline.Avatar), { 'data-component': 'Part' }, HTMLDivElement, 'Part'],
	['Timeline.Body', any(Timeline.Body), { 'data-component': 'Part' }, HTMLDivElement, 'Part'],
	['Timeline.Break', any(Timeline.Break), { 'data-component': 'Part' }, HTMLLIElement, 'Part'],
	['Timeline.Actions', any(Timeline.Actions), { 'data-component': 'Part' }, HTMLDivElement, 'Part'],
	['Token', any(Token), { text: 'Token', 'data-component': 'Token' }, HTMLSpanElement, 'Token'],
	[
		'Truncate',
		any(Truncate),
		{ title: 'Text', 'data-component': 'Truncate' },
		HTMLDivElement,
		'Truncate'
	]
];

describe('ref', () => {
	it('gives each variable bound to one its element, and null once it is gone', async () => {
		const told = vi.fn<(refs: Told) => void>();
		const { container, rerender } = await render(Refs, { told });
		const refs = told.mock.calls[0][0];
		expect(Object.keys(refs)).toHaveLength(79);
		for (const [name, element] of Object.entries(refs)) {
			const drawn = container.querySelector(
				`[data-testid="${name}"], .${name}, [data-component="${name}"]`
			);
			expect(drawn, name).not.toBeNull();
			expect(element, name).toBe(drawn);
		}
		await rerender({ show: false });
		for (const [name, element] of Object.entries(told.mock.lastCall![0])) {
			expect(element, name).toBeNull();
		}
	});

	for (const [name, component, given, type, dataComponent] of components) {
		it(`calls a function binding with ${name}'s element`, async () => {
			const set = vi.fn();
			const { container, unmount } = await render(RefOf, {
				component,
				given,
				set
			});
			const drawn = container.querySelector(`[data-component="${dataComponent}"]`);
			expect(drawn).toBeInstanceOf(type);
			expect(set.mock.calls).toEqual([[drawn]]);
			await unmount();
		});
	}

	const redrawn: [string, AnyComponent, string, string][] = [
		['ActionList', any(ActionList), 'ul', 'ol'],
		['ActionList.LinkItem', any(ActionList.LinkItem), 'a', 'button'],
		['BranchName', any(BranchName), 'a', 'button'],
		['Button', any(Button), 'button', 'a'],
		['ButtonGroup', any(ButtonGroup), 'div', 'section'],
		['Heading', any(Heading), 'h2', 'h3'],
		['Label', any(Label), 'span', 'button'],
		['Link', any(Link), 'a', 'button'],
		['LinkButton', any(LinkButton), 'a', 'button'],
		['NavList.Item', any(NavList.Item), 'a', 'button'],
		['PageHeader', any(PageHeader), 'div', 'header'],
		['ParentLink', any(PageHeader.ParentLink), 'a', 'button'],
		['Title', any(PageHeader.Title), 'h2', 'h1'],
		['Stack', any(Stack), 'div', 'ul'],
		['Stack.Item', any(Stack.Item), 'div', 'li'],
		['Text', any(Text), 'span', 'p']
	];

	for (const [name, component, before, after] of redrawn) {
		it(`gives ${name}'s new element when its as changes`, async () => {
			const set = vi.fn();
			const { container, rerender } = await render(RefOf, {
				component,
				set
			});
			expect(set.mock.lastCall![0]).toBe(container.querySelector(`${before}[data-component]`));
			await rerender({ given: { as: after } });
			const drawn = container.querySelector(`${after}[data-component]`);
			expect(drawn).not.toBeNull();
			expect(set.mock.lastCall![0]).toBe(drawn);
		});
	}

	it("gives ActionList.Item's new element as it becomes inactive", async () => {
		const set = vi.fn();
		const component = any(ActionList.Item);
		const { container, rerender } = await render(RefOf, { component, set });
		expect(set.mock.lastCall![0]).toBe(container.querySelector('button'));
		await rerender({ given: { inactiveText: 'Not now' } });
		expect(set.mock.lastCall![0]).toBe(container.querySelector('li'));
		await rerender({ given: {} });
		expect(set.mock.lastCall![0]).toBe(container.querySelector('button'));
	});

	it("gives TextInput.Action's new button as it is given a text, and a tooltip", async () => {
		const set = vi.fn();
		const component = any(TextInput.Action);
		const named = { 'aria-label': 'Search' };
		const { container, rerender } = await render(RefOf, {
			component,
			given: { icon, ...named },
			set
		});
		const text = createRawSnippet(() => ({ render: () => '<b>Search</b>' }));
		for (const given of [{ children: text }, { children: text, ...named }, { icon, ...named }]) {
			const before = container.querySelector('button');
			expect(set.mock.lastCall![0]).toBe(before);
			await rerender({ given });
			expect(container.querySelector('button')).not.toBe(before);
			expect(set.mock.lastCall![0]).toBe(container.querySelector('button'));
		}
	});

	it("gives FormControl's new root when its layout changes", async () => {
		const set = vi.fn();
		const { container, rerender } = await render(RefOf, {
			component: any(FormControl),
			given: { label },
			set
		});
		const vertical = container.querySelector('.ControlVerticalLayout');
		expect(vertical).not.toBeNull();
		expect(set.mock.lastCall![0]).toBe(vertical);
		await rerender({ given: { label, layout: 'horizontal' } });
		const horizontal = container.querySelector('.ControlHorizontalLayout');
		expect(horizontal).not.toBeNull();
		expect(set.mock.lastCall![0]).toBe(horizontal);
	});
});

// An unbound ref is lost once the app spreads new props, and a function binding may give none back,
// so a component that uses its own element can't go by its ref.
describe("a component's use of its own element", () => {
	it("doesn't need the ref: a Checkbox keeps its mixed state through a click", async () => {
		const component = any(Checkbox);
		await render(RefOf, { component, given: { indeterminate: true }, set: vi.fn() });
		const checkbox = page.getByRole('checkbox');
		await userEvent.click(checkbox);
		await expect.element(checkbox).toBePartiallyChecked();
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'mixed');
	});

	it("doesn't need the ref: a Select goes to the option of a new value", async () => {
		const component = any(Select);
		const options = createRawSnippet(() => ({
			render: () =>
				'<optgroup><option value="one">1</option><option value="two">2</option></optgroup>'
		}));
		const given = { children: options, value: 'one' };
		const { rerender } = await render(RefOf, { component, given, set: vi.fn() });
		await expect.element(page.getByRole('combobox')).toHaveValue('one');
		await rerender({ given: { ...given, value: 'two' } });
		await expect.element(page.getByRole('combobox')).toHaveValue('two');
	});

	const checked: [string, AnyComponent, string, 'warn' | 'error'][] = [
		['Button', any(Button), 'p', 'warn'],
		['Heading', any(Heading), 'p', 'warn'],
		['Title', any(PageHeader.Title), 'p', 'warn'],
		['Link', any(Link), 'span', 'error'],
		['ParentLink', any(PageHeader.ParentLink), 'span', 'error']
	];

	for (const [name, component, as, level] of checked) {
		it(`doesn't need the ref: ${name} still checks the element it draws`, async () => {
			const write = vi.spyOn(console, level).mockImplementation(() => {});
			await render(RefOf, { component, given: { as }, set: vi.fn() });
			expect(write).toHaveBeenCalledTimes(1);
			write.mockRestore();
		});
	}
});
