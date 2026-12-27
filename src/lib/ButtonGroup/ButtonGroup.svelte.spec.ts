// @primer/react 38.50.0's tests of ButtonGroup (packages/react/src/ButtonGroup/ButtonGroup.test.tsx), with
// a comparison with what Primer draws, and what the port does beyond it. Those of its ref are in
// ref.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount as unmountApp } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asPortedGroup,
	groups,
	primerMarkup,
	type GroupCase
} from '../../testing/ButtonGroupMarkup.js';
import { asDrawn } from '../../testing/ButtonMarkup.js';
import serverMarkup from '../../testing/ButtonGroup.server.txt?raw';
import groupStyles from '../../testing/ButtonGroupPrimer.css?raw';
import primerStyles from '../../testing/ButtonPrimer.css?raw';
import ButtonGroupCases from './ButtonGroupCases.test.svelte';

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
	for (const element of added.splice(0)) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const three = groups.three;

const draw = (given: Record<string, unknown> = {}, drawn: GroupCase = three) =>
	render(ButtonGroupCases, { ...drawn, given });

const group = (root: ParentNode = document) =>
	root.querySelector<HTMLElement>('[data-component="ButtonGroup"]')!;

const buttons = (root: ParentNode = document) => [
	...group(root).querySelectorAll<HTMLElement>('button, a')
];

// The icon is named by its tooltip, and has no text.
const focused = () => document.activeElement!.textContent || 'icon';

/** Each button's corners, from the one at the top left, clockwise. */
const corners = (root: ParentNode = document) =>
	buttons(root).map((button) => {
		const style = getComputedStyle(button);
		return [
			style.borderTopLeftRadius,
			style.borderTopRightRadius,
			style.borderBottomRightRadius,
			style.borderBottomLeftRadius
		]
			.map(parseFloat)
			.join(' ');
	});

/** Where each button is in its group, and its size. */
function places(root: ParentNode) {
	const box = group(root).getBoundingClientRect();
	const rounded = (value: number) => Math.round(value * 10) / 10;
	return [
		[rounded(box.width), rounded(box.height)],
		...buttons(root).map((button) => {
			const { left, top, width, height } = button.getBoundingClientRect();
			return [left - box.left, top - box.top, width, height].map(rounded);
		})
	];
}

describe('ButtonGroup', () => {
	it('should support `className` on the outermost element', async () => {
		await draw({ class: 'test-class' });
		expect(group().classList.contains('test-class')).toBe(true);
		expect(group().classList.contains('ButtonGroup')).toBe(true);
	});

	it('renders a <div>', async () => {
		await draw({ 'data-testid': 'button-group' });
		expect(page.getByTestId('button-group').element().tagName).toBe('DIV');
	});

	it('renders data-component attribute', async () => {
		const { container } = await draw();
		expect(container.querySelector('[data-component="ButtonGroup"]')).not.toBeNull();
	});

	it('should respect role prop', async () => {
		await draw({ role: 'toolbar' });
		await expect.element(page.getByRole('toolbar')).toBeInTheDocument();
	});
});

describe("ButtonGroup, beside Primer's", () => {
	it.each(Object.entries(groups))("draws Primer's markup: %s", async (shape, drawn) => {
		// Primer's effects change a toolbar's tab stops, and so do the port's.
		const { container } = await render(ButtonGroupCases, drawn);
		expect(asDrawn(container.innerHTML)).toBe(asPortedGroup(primerMarkup[shape]));
	});

	it.each([
		['ltr', ''],
		['rtl', ''],
		['ltr', '150px']
	])("is laid out as Primer's: %s, in a width of '%s'", async (dir, width) => {
		document.documentElement.dir = dir;
		add('style', document.head).textContent = primerStyles + groupStyles;
		const theirs = add('div');
		for (const [shape, drawn] of Object.entries(groups)) {
			// How they share a width too narrow for them has a test of its own.
			if (width && shape.startsWith('wraps')) continue;
			const { container, unmount } = await draw({}, drawn);
			theirs.innerHTML = primerMarkup[shape];
			for (const box of [container, theirs]) box.style.width = width;
			expect(places(container), shape).toEqual(places(theirs));

			// In right-to-left text, Primer's has the corners of left-to-right text.
			const mirrored = (all: string) => {
				const [topLeft, topRight, bottomRight, bottomLeft] = all.split(' ');
				return [topRight, topLeft, bottomLeft, bottomRight].join(' ');
			};
			const expected = corners(theirs).map((all) => (dir === 'rtl' ? mirrored(all) : all));
			expect(corners(container), shape).toEqual(expected);

			const [port, primer] = [container, theirs].map((root) => getComputedStyle(group(root)));
			const differing = [...port].filter(
				(name) => port.getPropertyValue(name) !== primer.getPropertyValue(name)
			);
			expect(differing, shape).toEqual([]);
			await unmount();
		}
	});
});

describe("ButtonGroup, beyond Primer's tests", () => {
	it.each([
		['ltr', ['6 0 0 6', '0 0 0 0', '0 6 6 0']],
		['rtl', ['0 6 6 0', '0 0 0 0', '6 0 0 6']]
	])("rounds the group's own corners in %s text", async (dir, expected) => {
		document.documentElement.dir = dir;
		await draw();
		expect(corners()).toEqual(expected);
	});

	it.each([
		['the first', 0],
		['one in the middle', 1],
		['the last', 2]
	])('is a group of two when %s of three is not drawn', async (_, left) => {
		await render(ButtonGroupCases, { ...groups.tooltips, without: [left] });
		expect(corners()).toEqual(['6 0 0 6', '0 6 6 0']);
		const [first, last] = buttons().map((button) => button.getBoundingClientRect());
		expect(Math.round(first.right - last.left)).toBe(1);
	});

	it('fits a narrow space when the text of its buttons wraps', async () => {
		const { container } = await draw({}, groups.wraps);
		const heights = () => buttons().map((button) => button.offsetHeight);
		const before = heights();
		container.style.width = '150px';
		expect(group().offsetWidth).toBe(150);
		// The last goes past its end by the pixel that joins it to the next.
		const ends = buttons().map((button) => Math.round(button.getBoundingClientRect().right));
		expect(ends.at(-1)).toBe(Math.round(group().getBoundingClientRect().right) + 1);
		heights().forEach((height, index) => expect(height).toBeGreaterThan(before[index]));
	});

	it('has the button that is hovered, pressed or focused over the ones beside it', async () => {
		await draw({}, groups['not loading']);
		const over = () => [...group().children].map((child) => getComputedStyle(child).zIndex);
		expect(over()).toEqual(['auto', 'auto', 'auto']);
		await userEvent.hover(buttons()[1]);
		expect(over()).toEqual(['auto', '1', 'auto']);
		await userEvent.unhover(buttons()[1]);
		buttons()[0].focus();
		expect(over()).toEqual(['1', 'auto', 'auto']);
	});

	it.each(['before', 'after'])('leaves a popover %s the buttons as it is', async (where) => {
		add('style', document.head).textContent = '[popover] > button { border-radius: 4px; }';
		await draw();
		const menu = add('div');
		menu.setAttribute('popover', '');
		menu.innerHTML = '<button>Rename</button>';
		if (where === 'before') group().prepend(menu);
		else group().append(menu);
		menu.showPopover();
		expect(getComputedStyle(menu).position).toBe('fixed');
		expect(getComputedStyle(menu).marginInlineEnd).not.toBe('-1px');
		const joined = ['6 0 0 6', '0 0 0 0', '0 6 6 0'];
		expect(corners()).toEqual(where === 'before' ? ['4 4 4 4', ...joined] : [...joined, '4 4 4 4']);
	});

	it('leaves each button at its own height', async () => {
		const { container } = await draw({}, groups['wraps in part']);
		container.style.width = '120px';
		const [wrapped, short] = buttons();
		expect(wrapped.offsetHeight).toBeGreaterThan(32);
		expect(short.offsetHeight).toBe(32);
		expect(short.getBoundingClientRect().top).toBe(group().getBoundingClientRect().top);
	});

	it('has what is hidden in a button that loads stay beside it', async () => {
		await draw({}, groups.loading);
		const wrapper = group().querySelector('[data-loading-wrapper]');
		const hidden = wrapper!.querySelector<HTMLElement>(':scope > [class*="VisuallyHidden"]');
		expect(hidden!.offsetParent).toBe(wrapper);
	});

	describe('as a toolbar', () => {
		const press = async (...keys: string[]) => {
			const reached = [];
			for (const key of keys) {
				await userEvent.keyboard(`{${key}}`);
				reached.push(focused());
			}
			return reached;
		};

		it.each([
			['ltr', 'ArrowRight', 'ArrowLeft'],
			['rtl', 'ArrowLeft', 'ArrowRight']
		])('goes along its buttons with the arrow keys in %s text', async (dir, next, previous) => {
			document.documentElement.dir = dir;
			await draw({}, groups.toolbar);
			buttons()[0].focus();
			// The third of them is disabled.
			expect(await press(next, next, next)).toEqual(['icon', 'Three', 'One']);
			expect(await press(previous, previous, previous)).toEqual(['Three', 'icon', 'One']);
		});

		it('takes no other key', async () => {
			await draw({}, groups.toolbar);
			buttons()[1].focus();
			expect(await press('ArrowDown', 'ArrowUp', 'Home', 'End')).toEqual(
				Array.from({ length: 4 }, () => 'icon')
			);
		});

		it('is one tab stop, on the button that was focused last', async () => {
			const before = add('button');
			before.textContent = 'Before';
			document.body.prepend(before);
			await draw({}, groups.toolbar);
			const after = add('button');
			after.textContent = 'After';
			before.focus();
			expect(await press('Tab', 'ArrowRight', 'Tab')).toEqual(['One', 'icon', 'After']);
			await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
			expect(focused()).toBe('icon');
		});

		it('is one while its role is toolbar', async () => {
			const { rerender } = await draw();
			const stops = () => buttons().map((button) => button.tabIndex);
			expect(stops()).toEqual([0, 0, 0]);
			await rerender({ given: { role: 'toolbar' } });
			expect(stops()).toEqual([0, -1, -1]);
			await rerender({ given: { role: 'group' } });
			expect(stops()).toEqual([0, 0, 0]);
			buttons()[0].focus();
			expect(await press('ArrowRight')).toEqual(['One']);
		});

		it('keeps its tab stop as its other props change', async () => {
			const { rerender } = await draw({ role: 'toolbar' });
			buttons()[1].focus();
			await rerender({ given: { role: 'toolbar', title: 'Views' } });
			expect(group().title).toBe('Views');
			expect(buttons().map((button) => button.tabIndex)).toEqual([-1, 0, -1]);
		});

		it('takes in the buttons that come, and lets go of the ones that leave', async () => {
			const { rerender } = await render(ButtonGroupCases, {
				...three,
				given: { role: 'toolbar' },
				without: [1]
			});
			buttons()[0].focus();
			expect(await press('ArrowRight')).toEqual(['Three']);
			await rerender({ without: [2] });
			await expect.poll(() => buttons().map((button) => button.tabIndex)).toEqual([0, -1]);
			buttons()[0].focus();
			expect(await press('ArrowRight', 'ArrowRight')).toEqual(['Two', 'One']);
		});
	});

	it("takes over the server's markup", async () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const drawn = group(target);
		const app = hydrate(ButtonGroupCases, { target, props: groups.toolbar });
		flushSync();
		expect(group(target)).toBe(drawn);
		expect(buttons(target).map((button) => button.tabIndex)).toEqual([0, -1, 0, -1]);
		await unmountApp(app);
	});
});
