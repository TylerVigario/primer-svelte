// @primer/react 38.50.0's own tests (packages/react/src/Popover/Popover.test.tsx), case by case, and
// tests of the markup, of the stylesheet, which Primer checks by screenshot, and of where the port
// departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	popovers,
	primerMarkup,
	withSortedAttributes,
	type PopoverCase
} from '../../testing/PopoverMarkup.js';
import PopoverCases from './PopoverCases.test.svelte';
import PopoverNested from './PopoverNested.test.svelte';
import PopoverPage from './PopoverPage.test.svelte';
import type { PopoverCaret } from './types.js';

async function draw(props: PopoverCase) {
	const drawn = await render(PopoverCases, props);
	const popover = drawn.container.querySelector<HTMLElement>('.Popover')!;
	const content = drawn.container.querySelector<HTMLElement>('.PopoverContent')!;
	return { ...drawn, popover, content };
}

const carets: PopoverCaret[] = [
	'top',
	'bottom',
	'left',
	'right',
	'bottom-left',
	'bottom-right',
	'top-left',
	'top-right',
	'left-bottom',
	'left-top',
	'right-bottom',
	'right-top'
];

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
	// As Primer's BaseStyles sizes everything.
	const sheet = Object.assign(document.createElement('style'), {
		id: 'page-style',
		textContent: '* { box-sizing: border-box; }'
	});
	document.head.append(sheet);
});

afterEach(() => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.getElementById('page-style')?.remove();
});

describe('Popover', () => {
	it('renders with the custom className', async () => {
		const { popover, content } = await draw({
			popover: { class: 'test-class' },
			content: { class: 'its-class' }
		});
		expect(popover).toHaveClass('Popover', 'test-class');
		expect(content).toHaveClass('PopoverContent', 'its-class');
	});

	it.each(carets)('renders correctly for a caret position of %s', async (caret) => {
		await draw({ popover: { caret, open: true } });
		const popover = page.getByText('Hello!', { exact: true }).element().parentElement;
		expect(popover).toHaveAttribute('data-component', 'Popover');
		expect(popover).toHaveAttribute('data-caret', caret);
	});

	it('renders data-component attributes for Popover and Popover.Content', async () => {
		const { popover, content } = await draw({});
		expect(popover).toHaveAttribute('data-component', 'Popover');
		expect(content).toHaveAttribute('data-component', 'Popover.Content');
	});

	it('renders both elements as a <div>', async () => {
		const { popover, content } = await draw({});
		expect([popover.tagName, content.tagName]).toEqual(['DIV', 'DIV']);
	});

	it('calls onEscape when the popover is open', async () => {
		const onEscape = vi.fn();
		await draw({ popover: { open: true }, content: { onEscape } });
		await userEvent.keyboard('{Escape}');
		expect(onEscape).toHaveBeenCalledExactlyOnceWith(expect.any(KeyboardEvent));
	});

	it('does not call onEscape when the popover is closed', async () => {
		const onEscape = vi.fn();
		await draw({ popover: { open: false }, content: { onEscape } });
		await userEvent.keyboard('{Escape}');
		expect(onEscape).not.toHaveBeenCalled();
	});

	it('prevents lower overlays from handling Escape', async () => {
		const told = vi.fn();
		await render(PopoverPage, { first: true, told });
		await userEvent.keyboard('{Escape}');
		expect(told.mock.calls.map(([what]) => what as string)).toEqual(['first escape']);
	});
});

describe("Popover, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(popovers)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(PopoverCases, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('is seen only while it is open, over the page or in its place in it', async () => {
		const { popover, rerender } = await draw({});
		const style = getComputedStyle(popover);
		expect([style.display, style.position, style.zIndex]).toEqual(['none', 'absolute', '100']);
		await rerender({ popover: { open: true } });
		expect([style.display, style.position]).toEqual(['block', 'absolute']);
		await rerender({ popover: { open: true, relative: true } });
		expect([style.display, style.position]).toEqual(['block', 'relative']);
	});

	it('is a white box with rounded corners and a shadow', async () => {
		const { content } = await draw({ popover: { open: true } });
		const style = getComputedStyle(content);
		expect(style.position).toBe('relative');
		expect(style.padding).toBe('24px');
		expect(style.backgroundColor).toBe('rgb(255, 255, 255)');
		expect(style.borderTopLeftRadius).toBe('6px');
		expect(style.boxShadow).not.toBe('none');
	});

	it.each([
		['xsmall', 192],
		['small', 320],
		['medium', 480],
		['large', 640],
		['xlarge', 960]
	] as const)('is %s, %d pixels wide, in the middle', async (width, pixels) => {
		const { popover, content } = await draw({
			popover: { open: true, relative: true, style: 'width: 1000px' },
			content: { width }
		});
		const [around, box] = [popover, content].map((element) => element.getBoundingClientRect());
		expect(box.width).toBe(pixels);
		expect(box.left - around.left).toBeCloseTo((1000 - pixels) / 2, 1);
	});

	it.each([
		['small', '256px'],
		['medium', '320px'],
		['large', '432px'],
		['xlarge', '600px']
	] as const)('is %s, %s high', async (height, pixels) => {
		const { content } = await draw({ popover: { open: true }, content: { height } });
		expect(getComputedStyle(content).height).toBe(pixels);
	});

	it('is as wide as the page lets it be, and as high as what it holds, when they are auto', async () => {
		const { content, rerender } = await draw({
			popover: { open: true, relative: true, style: 'width: 700px; height: 500px' },
			content: { width: 'auto', height: 'auto' }
		});
		const high = content.getBoundingClientRect().height;
		expect(content.getBoundingClientRect().width).toBe(700);
		expect(high).toBeLessThan(100);
		await rerender({ content: { width: 'auto', height: 'fit-content' } });
		expect(content.getBoundingClientRect().height).toBe(high);
	});

	describe('its caret', () => {
		// Each caret: the side it is on, and how far its middle is from the box's start on that side,
		// its middle or its end, in pixels.
		it.each<
			[PopoverCaret, 'Top' | 'Right' | 'Bottom' | 'Left', 'start' | 'middle' | 'end', number]
		>([
			['top', 'Top', 'middle', -1],
			['top-left', 'Top', 'start', 32],
			['top-right', 'Top', 'end', 28],
			['bottom', 'Bottom', 'middle', -1],
			['bottom-left', 'Bottom', 'start', 32],
			['bottom-right', 'Bottom', 'end', 28],
			['left', 'Left', 'middle', -1],
			['left-top', 'Left', 'start', 23],
			['left-bottom', 'Left', 'end', 24],
			['right', 'Right', 'middle', -1],
			['right-top', 'Right', 'start', 23],
			['right-bottom', 'Right', 'end', 24]
		])('points out of its side: %s', async (caret, side, from, distance) => {
			const { content } = await draw({
				popover: { open: true, relative: true, caret },
				content: { height: 'small' }
			});
			const box = content.getBoundingClientRect();
			const across = side === 'Top' || side === 'Bottom';
			const long = across ? box.width : box.height;
			for (const [layer, half, out, color] of [
				['::before', 8, 16, 'rgb(209, 217, 224)'],
				['::after', 7, 14, 'rgb(255, 255, 255)']
			] as const) {
				const style = getComputedStyle(content, layer);
				expect(style.position).toBe('absolute');
				expect([style.width, style.height, style.content]).toEqual(['0px', '0px', '""']);
				const px = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
				// Browsers give an offset left out as the distance it comes to.
				const start = across ? px('left') + px('margin-left') : px('top') + px('margin-top');
				const middle = start + half;
				const measured = { start: middle, middle: middle - long / 2, end: long - middle }[from];
				expect(measured).toBeCloseTo(distance, 0);
				expect(px(side.toLowerCase())).toBe(-out);
				expect(style.marginLeft).toBe(across && from === 'middle' ? `-${half + 1}px` : '0px');
				for (const name of ['Top', 'Right', 'Bottom', 'Left'] as const) {
					expect(style[`border${name}Width`]).toBe(`${half}px`);
					const opposite = { Top: 'Bottom', Bottom: 'Top', Left: 'Right', Right: 'Left' }[side];
					expect(style[`border${name}Color`]).toBe(name === opposite ? color : 'rgba(0, 0, 0, 0)');
				}
			}
		});

		it("is its own popover's, inside another", async () => {
			const look = (element: Element) =>
				['::before', '::after'].map((layer) => {
					const style = getComputedStyle(element, layer);
					const sides = ['Top', 'Right', 'Bottom', 'Left'] as const;
					return sides.map((side) => [
						style.getPropertyValue(`margin-${side.toLowerCase()}`),
						style[`border${side}Color`]
					]);
				});
			for (const inner of carets) {
				const alone = await draw({ popover: { open: true, relative: true, caret: inner } });
				const expected = look(alone.content);
				await alone.unmount();
				for (const outer of ['bottom', 'left-top', 'top-right'] as const) {
					const nested = await render(PopoverNested, { outer, inner });
					expect(look(page.getByTestId('inner').element())).toEqual(expected);
					await nested.unmount();
				}
			}
		});

		it("moves with its popover's", async () => {
			const { content, rerender } = await draw({ popover: { open: true, caret: 'top' } });
			const color = () => getComputedStyle(content, '::before').borderTopColor;
			expect(color()).toBe('rgba(0, 0, 0, 0)');
			await rerender({ popover: { open: true, caret: 'bottom' } });
			expect(color()).toBe('rgb(209, 217, 224)');
		});

		it.each<[PopoverCaret, number]>([
			['top-left', -9],
			['bottom-left', -9],
			['top-right', 9],
			['bottom-right', 9]
		])('is near what a box at its side points at: %s', async (caret, moved) => {
			const { popover, content } = await draw({
				popover: { open: true, relative: true, caret, style: 'width: 600px' }
			});
			const [around, box] = [popover, content].map((element) => element.getBoundingClientRect());
			const side = moved < 0 ? 'left' : 'right';
			expect(box[side] - around[side]).toBe(moved);
		});
	});

	describe('a click outside of it', () => {
		const heard = async (
			props: Omit<Parameters<typeof PopoverPage>[1], 'told'>,
			act: () => Promise<void>
		) => {
			const told = vi.fn<(what: string, event: Event) => void>();
			const drawn = await render(PopoverPage, { ...props, told });
			await act();
			return { ...drawn, told, what: () => told.mock.calls.map(([what]) => what) };
		};
		const onPage = () => userEvent.click(page.getByText('Page'));

		it('is told as the button goes down, while it is open', async () => {
			const { told, what, rerender } = await heard({ first: true }, onPage);
			expect(what()).toEqual(['first click']);
			expect(told.mock.calls[0][1]).toBeInstanceOf(MouseEvent);
			expect(told.mock.calls[0][1].type).toBe('mousedown');
			told.mockClear();
			await rerender({ first: false });
			await onPage();
			expect(what()).toEqual([]);
			await rerender({ first: true });
			await onPage();
			expect(what()).toEqual(['first click']);
		});

		it('is not one with another button, nor one in it', async () => {
			const { what } = await heard({ first: true }, async () => {
				await userEvent.click(page.getByText('Page'), { button: 'right' });
				await userEvent.click(page.getByText('First'));
			});
			expect(what()).toEqual([]);
		});

		it('is told even if the page keeps it to itself', async () => {
			const keep = (event: Event) => event.stopPropagation();
			document.body.addEventListener('mousedown', keep);
			const { what } = await heard({ first: true }, onPage);
			document.body.removeEventListener('mousedown', keep);
			expect(what()).toEqual(['first click']);
		});

		it('is not one on what it ignores', async () => {
			const { what, rerender } = await heard({ first: true, ignore: true }, onPage);
			expect(what()).toEqual([]);
			await rerender({ ignore: false });
			await onPage();
			expect(what()).toEqual(['first click']);
		});

		it('is told to the last one first, up to the one it is in', async () => {
			const { told, what } = await heard({ first: true, second: true }, onPage);
			expect(what()).toEqual(['second click', 'first click']);
			told.mockClear();
			await userEvent.click(page.getByText('First'));
			expect(what()).toEqual(['second click']);
			told.mockClear();
			await userEvent.click(page.getByText('Second'));
			expect(what()).toEqual([]);
		});

		it('is told to one inside another first, whichever opened first', async () => {
			const { told, what, rerender } = await heard(
				{ first: false, second: true, nested: true },
				async () => {}
			);
			await rerender({ first: true });
			await onPage();
			expect(what()).toEqual(['second click', 'first click']);
			told.mockClear();
			await userEvent.keyboard('{Escape}');
			expect(what()).toEqual(['second escape']);
		});

		it("is not told once one's handler prevents its default", async () => {
			const told = vi.fn((what: string, event: Event) => {
				if (what === 'second click') event.preventDefault();
			});
			await render(PopoverPage, { first: true, second: true, told });
			await onPage();
			expect(told.mock.calls.map(([what]) => what)).toEqual(['second click']);
		});
	});

	it('leaves Escape to the page once it closes, or without an onEscape', async () => {
		const told = vi.fn();
		const { rerender } = await render(PopoverPage, { first: true, told });
		await rerender({ first: false });
		await userEvent.keyboard('{Escape}');
		expect(told.mock.calls.map(([what]) => what as string)).toEqual(['page escape']);
		told.mockClear();
		await draw({ popover: { open: true } });
		await userEvent.keyboard('{Escape}a');
		expect(told.mock.calls.map(([what]) => what as string)).toEqual(['page escape']);
	});

	it('leaves an Escape the page has handled', async () => {
		const onEscape = vi.fn();
		await draw({ popover: { open: true }, content: { onEscape } });
		const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
		event.preventDefault();
		document.body.dispatchEvent(event);
		expect(onEscape).not.toHaveBeenCalled();
		document.body.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
		);
		expect(onEscape).toHaveBeenCalledOnce();
	});

	it('listens on the document only while one is open', async () => {
		const added = vi.spyOn(document, 'addEventListener');
		const removed = vi.spyOn(document, 'removeEventListener');
		const types = (spy: typeof added | typeof removed) =>
			spy.mock.calls
				.map(([type]) => type)
				.filter((type) => type === 'mousedown' || type === 'keydown');
		const one = await draw({});
		expect(types(added)).toEqual([]);
		await one.rerender({ popover: { open: true } });
		const two = await draw({ popover: { open: true } });
		expect(types(added).sort()).toEqual(['keydown', 'mousedown']);
		await one.rerender({ popover: { open: false } });
		expect(types(removed)).toEqual([]);
		await two.unmount();
		expect(types(removed).sort()).toEqual(['keydown', 'mousedown']);
		added.mockRestore();
		removed.mockRestore();
	});
});
