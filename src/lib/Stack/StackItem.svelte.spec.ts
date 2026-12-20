// @primer/react 38.50.0's own tests (packages/react/src/Stack/__tests__/StackItem.test.tsx), case
// by case, and tests of the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Stacked from './Stacked.test.svelte';
import type { StackItemProps } from './types.js';

type Item = StackItemProps & { text?: string };

async function draw(...items: Item[]) {
	const { container } = await render(Stacked, { items });
	const stack = container.firstElementChild;
	if (!(stack instanceof HTMLElement)) throw new Error('No Stack drawn');
	return [...stack.children] as HTMLElement[];
}

afterEach(async () => {
	document.getElementById('page-style')?.remove();
	await page.viewport(1280, 720);
});

describe('StackItem', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const items = document.getElementsByClassName('StackItem');
		expect(items).toHaveLength(1);
		expect(items[0]).toHaveClass('test-class');
	});

	it('renders data-component attribute', async () => {
		await draw({ 'data-testid': 'stack-item', text: 'Content' });
		await expect
			.element(page.getByTestId('stack-item'))
			.toHaveAttribute('data-component', 'StackItem');
	});

	it('should render its children', async () => {
		await draw({ 'data-testid': 'stack-item', text: 'Content' });
		await expect.element(page.getByTestId('stack-item')).toHaveTextContent('Content');
	});

	it('should support the `grow` prop', async () => {
		await draw({ 'data-testid': 'grow-true', grow: true }, { 'data-testid': 'grow-false' });
		await expect.element(page.getByTestId('grow-true')).toHaveAttribute('data-grow', 'true');
		await expect.element(page.getByTestId('grow-false')).not.toHaveAttribute('data-grow', 'false');
	});

	it('should support responsive `grow` values', async () => {
		await draw({
			'data-testid': 'responsive-grow',
			grow: { narrow: true, regular: false, wide: true }
		});
		const item = page.getByTestId('responsive-grow');
		await expect.element(item).toHaveAttribute('data-grow-narrow', 'true');
		await expect.element(item).toHaveAttribute('data-grow-regular', 'false');
		await expect.element(item).toHaveAttribute('data-grow-wide', 'true');
	});

	it('should support the `shrink` prop', async () => {
		await draw({ 'data-testid': 'shrink-true', shrink: true }, { 'data-testid': 'shrink-false' });
		await expect.element(page.getByTestId('shrink-true')).toHaveAttribute('data-shrink', 'true');
		await expect
			.element(page.getByTestId('shrink-false'))
			.not.toHaveAttribute('data-shrink', 'false');
	});

	it('should support responsive `shrink` values', async () => {
		await draw({
			'data-testid': 'responsive-shrink',
			shrink: { narrow: true, regular: false, wide: true }
		});
		const item = page.getByTestId('responsive-shrink');
		await expect.element(item).toHaveAttribute('data-shrink-narrow', 'true');
		await expect.element(item).toHaveAttribute('data-shrink-regular', 'false');
		await expect.element(item).toHaveAttribute('data-shrink-wide', 'true');
	});

	it('should render a custom component with the `as` prop', async () => {
		const [item] = await draw({ as: 'li', text: 'Content' });
		expect(item.nodeName).toBe('LI');
		await expect.element(item).toHaveTextContent('Content');
	});
});

// A width in each of Primer's viewport ranges, each at the edge of its range: narrow below 48rem
// (768px), regular from 48rem and wide from 87.5rem (1400px).
const widths = { narrow: 767, regular: 768, wide: 1400 } as const;

const flex = (item: HTMLElement) => {
	const style = getComputedStyle(item);
	return [style.flexGrow, style.flexShrink];
};

describe('StackItem, beyond Primer’s tests', () => {
	it('keeps its data-component when given another', async () => {
		const [item] = await draw({ 'data-component': 'Other' });
		await expect.element(item).toHaveAttribute('data-component', 'StackItem');
	});

	it('keeps its size unless there is too little room, and can shrink below its content', async () => {
		const [item] = await draw({ text: 'Content' });
		const style = getComputedStyle(item);
		expect([style.flexGrow, style.flexShrink, style.flexBasis]).toEqual(['0', '1', 'auto']);
		expect(style.minInlineSize).toBe('0px');
	});

	it('grows when grow is true, and keeps its size when shrink is false', async () => {
		const [grows, keeps, neither] = await draw(
			{ grow: true },
			{ shrink: false },
			{ grow: false, shrink: true }
		);
		expect(flex(grows)).toEqual(['1', '1']);
		expect(flex(keeps)).toEqual(['0', '0']);
		expect(flex(neither)).toEqual(['0', '1']);
	});

	it('takes a narrow value at every width unless another range is given', async () => {
		const [item] = await draw({ grow: { narrow: true }, shrink: { narrow: false } });
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			expect([width, ...flex(item)]).toEqual([width, '1', '0']);
		}
	});

	it.each(['regular', 'wide'] as const)(
		'takes each value given for a %s viewport, at that width',
		async (range) => {
			await page.viewport(widths[range], 720);
			// Each pair is set against the item's default, or against the narrow value given.
			const [grows, stops, shrinks, keeps] = await draw(
				{ grow: { [range]: true } },
				{ grow: { narrow: true, [range]: false } },
				{ shrink: { narrow: false, [range]: true } },
				{ shrink: { [range]: false } }
			);
			expect(flex(grows)[0]).toBe('1');
			expect(flex(stops)[0]).toBe('0');
			expect(flex(shrinks)[1]).toBe('1');
			expect(flex(keeps)[1]).toBe('0');
		}
	);

	it('changes with the viewport, each range taking its own value', async () => {
		const [item] = await draw({ grow: { narrow: false, regular: true, wide: false } });
		const seen = [];
		for (const width of [767, 768, 1399, 1400]) {
			await page.viewport(width, 720);
			seen.push(flex(item)[0]);
		}
		expect(seen).toEqual(['0', '1', '1', '0']);
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { flex-grow: 5; }';
		document.head.append(style);
		const [item] = await draw({ class: 'mine', grow: true });
		expect(flex(item)[0]).toBe('1');
	});
});
