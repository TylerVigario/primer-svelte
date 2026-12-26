// @primer/react 38.50.0's own tests (packages/react/src/Pagination/Pagination.test.tsx), case by case,
// and tests of the markup, of the stylesheet, which Primer checks by screenshot, of the clicks, and
// of where the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { ComponentProps } from 'svelte';
import {
	asDrawn,
	asPorted,
	paginations,
	primerMarkup,
	withSortedAttributes
} from '../../testing/PaginationMarkup.js';
import Paged from './Paged.test.svelte';
import type { PaginationProps } from './types.js';

async function draw(props: ComponentProps<typeof Paged>) {
	const drawn = await render(Paged, props);
	const steps = drawn.container.querySelector<HTMLElement>('.TablePaginationSteps');
	if (!steps) throw new Error('No Pagination drawn');
	const all = (component: string) =>
		steps.querySelectorAll<HTMLElement>(`[data-component="Pagination.${component}"]`);
	return { ...drawn, steps, all, items: () => [...steps.children] as HTMLElement[] };
}

const style = (element: Element) => getComputedStyle(element);
const outline = (element: Element) => {
	const { outlineWidth, outlineStyle, outlineColor, outlineOffset } = style(element);
	return [outlineWidth, outlineStyle, outlineColor, outlineOffset];
};
const link = (name: string) => page.getByRole('link', { name, exact: true });

// As the pages Primer's components are used on have it.
const borderBox = document.createElement('style');
borderBox.textContent = '* { box-sizing: border-box; }';

beforeEach(() => {
	document.head.append(borderBox);
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(async () => {
	borderBox.remove();
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	await page.viewport(1280, 720);
});

describe('Pagination', () => {
	it('renders with the custom className', async () => {
		const { container } = await draw({ pageCount: 5, currentPage: 1, class: 'test-class' });
		expect(container.querySelector('nav')).toHaveClass('PaginationContainer', 'test-class');
	});

	it.each([true, false])(
		'disables Next when there are no pages with showPages=%s',
		async (showPages) => {
			await draw({ pageCount: 0, currentPage: 1, showPages });
			const next = page.getByText('Next', { exact: true });
			await expect.element(next).toHaveAttribute('aria-disabled', 'true');
			await expect.element(next).not.toHaveAttribute('href');
		}
	);

	it('should render links instead of anchor tags with the renderPage prop', async () => {
		const { container } = await draw({ pageCount: 10, currentPage: 1, rendered: true });
		expect(container.querySelectorAll('a')).toHaveLength(10);
		expect(container.querySelectorAll('a[data-number]')).toHaveLength(10);
	});

	it.each([
		['Page', 1, false],
		['Page', 1, true],
		['PreviousPage', 3, false],
		['NextPage', 3, false],
		['PreviousPageIcon', 3, false],
		['NextPageIcon', 3, false]
	])(
		'renders Pagination.%s with data-component attribute, on page %i, renderPage: %s',
		async (component, currentPage, rendered) => {
			const { container, all } = await draw({ pageCount: 5, currentPage, rendered });
			expect(container.querySelector('[data-component="Pagination"]')).toBeInTheDocument();
			expect(all(component).length).toBeGreaterThan(0);
		}
	);
});

describe("Pagination, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(paginations)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(Paged, props);
			const markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup]);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(withSortedAttributes(markup));
		});
	}

	it.each([false, true])(
		'tells the app which page was clicked, renderPage: %s',
		async (rendered) => {
			const onPageChange = vi.fn((event: MouseEvent, n: number) => {
				event.preventDefault();
				return n;
			});
			await draw({ pageCount: 15, currentPage: 8, onPageChange, rendered });
			for (const name of ['Previous Page', 'Page 7', 'Page 15', 'Next Page'])
				await link(name).click();
			expect(onPageChange.mock.calls.map((call) => call[1])).toEqual([7, 7, 15, 9]);
			expect(onPageChange.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
		}
	);

	it('goes where its links lead when the app does nothing about a click', async () => {
		await draw({ pageCount: 3, currentPage: 1, hrefBuilder: (n) => `#list-${n}` });
		await link('Page 3').click();
		expect(location.hash).toBe('#list-3');
		history.replaceState(null, '', location.pathname + location.search);
	});

	it('follows the current page, and keeps the focus where it was', async () => {
		const drawn = await draw({ pageCount: 15, currentPage: 13 });
		const onPageChange = (event: MouseEvent, currentPage: number) => {
			event.preventDefault();
			void drawn.rerender({ currentPage });
		};
		await drawn.rerender({ onPageChange });
		const next = link('Next Page').element() as HTMLElement;
		next.focus();
		await userEvent.keyboard('{Enter}');
		await expect.element(link('Page 14')).toHaveAttribute('aria-current', 'page');
		expect(link('Page 13').element()).not.toHaveAttribute('aria-current');
		expect(document.activeElement).toBe(next);
		await userEvent.keyboard('{Enter}');
		await expect.element(link('Page 15')).toHaveAttribute('aria-current', 'page');
		expect(next).toBeInTheDocument();
		expect(next).not.toHaveAttribute('href');
	});

	it('draws each page in its place and color', async () => {
		const { items, container } = await draw({ pageCount: 15, currentPage: 8 });
		const boxes = items().map((item) => item.getBoundingClientRect());
		for (const box of boxes) expect(box.height).toBe(32);
		for (const [index, box] of boxes.slice(1).entries())
			expect(box.left - boxes[index].right).toBeCloseTo(4, 1);
		expect(Math.round(boxes[1].width)).toBe(32);
		const [previous, first, gap] = items();
		const current = link('Page 8').element();
		expect([previous, first, gap, current].map((item) => style(item).color)).toEqual([
			'rgb(9, 105, 218)',
			'rgb(31, 35, 40)',
			'rgb(129, 139, 152)',
			'rgb(255, 255, 255)'
		]);
		expect(style(current).backgroundColor).toBe('rgb(9, 105, 218)');
		expect(style(gap).cursor).toBe('default');
		const nav = style(container.querySelector('nav') as HTMLElement);
		expect([nav.marginTop, nav.marginBottom, nav.textAlign]).toEqual(['20px', '15px', 'center']);
		const icon = previous.querySelector('svg') as SVGElement;
		expect(style(icon).width).toBe(style(previous).fontSize);
		expect(style(icon).marginRight).toBe('4px');
	});

	it('keeps its pages from being selected with the text around them', async () => {
		const { items } = await draw({ pageCount: 15, currentPage: 8 });
		for (const item of items()) {
			expect(style(item).userSelect).toBe('none');
			// Safari before 27.3 has only this name for it.
			expect(style(item).getPropertyValue('-webkit-user-select')).toBe('none');
		}
	});

	it('draws Previous on the first page as disabled', async () => {
		const { items } = await draw({ pageCount: 5, currentPage: 1 });
		expect(style(items()[0]).color).toBe('rgb(129, 139, 152)');
		expect(style(items()[0]).cursor).toBe('default');
	});

	it('draws a ring around the page the keyboard is on, and one inside it on the current page', async () => {
		await draw({ pageCount: 5, currentPage: 2 });
		const [first, current] = [link('Page 1').element(), link('Page 2').element()] as HTMLElement[];
		const ring = ['2px', 'solid', 'rgb(9, 105, 218)', '-2px'];
		await userEvent.keyboard('{Shift}');
		first.focus();
		expect(outline(first)).toEqual(ring);
		expect(style(first).boxShadow).toBe('none');
		current.focus();
		expect(outline(current)).toEqual(ring);
		expect(style(current).boxShadow).toBe('rgb(255, 255, 255) 0px 0px 0px 3px inset');
	});

	it('colors the page under the pointer, but not a break', async () => {
		const { items } = await draw({ pageCount: 15, currentPage: 8 });
		const [, first, gap] = items();
		await userEvent.hover(first);
		await expect.poll(() => style(first).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		await userEvent.hover(gap);
		await expect.poll(() => style(first).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		expect(style(gap).backgroundColor).toBe('rgba(0, 0, 0, 0)');
	});

	const everywhere = [700, 767, 768, 1399, 1400, 1600];
	it.each<[string, PaginationProps['showPages'], number[]]>([
		['true', true, everywhere],
		['false', false, []],
		['not on narrow', { narrow: false }, [768, 1399, 1400, 1600]],
		['not on regular', { regular: false }, [700, 767]],
		['not on wide', { wide: false }, [700, 767, 768, 1399]],
		['on wide, not on regular', { regular: false, wide: true }, [700, 767, 1400, 1600]],
		['on wide only', { narrow: false, regular: false, wide: true }, [1400, 1600]],
		['on regular only', { narrow: false, regular: true, wide: false }, [768, 1399]],
		['nowhere', { narrow: false, regular: false, wide: false }, []]
	])('shows its pages at the widths showPages gives: %s', async (_, showPages, expected) => {
		const { items } = await draw({ pageCount: 5, currentPage: 2, showPages });
		const shown: number[] = [];
		for (const width of everywhere) {
			await page.viewport(width, 400);
			const visible = items().filter((item) => style(item).display !== 'none');
			expect(visible).toContain(items()[0]);
			expect(visible).toContain(items().at(-1));
			expect([2, 7]).toContain(visible.length);
			if (visible.length === 7) shown.push(width);
		}
		expect(shown).toEqual(expected);
	});

	it("puts the space after each page in the text's direction", async () => {
		const { container, items } = await draw({ pageCount: 5, currentPage: 2 });
		const gaps = () => {
			const boxes = items().map((item) => item.getBoundingClientRect());
			return boxes
				.slice(1)
				.map((box, index) =>
					Math.round(Math.max(box.left - boxes[index].right, boxes[index].left - box.right))
				);
		};
		expect(gaps()).toEqual([4, 4, 4, 4, 4, 4]);
		container.dir = 'rtl';
		expect(items()[0].getBoundingClientRect().left).toBeGreaterThan(
			items()[1].getBoundingClientRect().left
		);
		expect(gaps()).toEqual([4, 4, 4, 4, 4, 4]);
	});
});
