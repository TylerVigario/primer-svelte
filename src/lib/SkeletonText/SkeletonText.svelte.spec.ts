// @primer/react 38.50.0's own tests (packages/react/src/SkeletonText/SkeletonText.test.tsx), case by
// case, and tests of the markup, of the stylesheet, which Primer checks by screenshot, and of where
// the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { ComponentProps } from 'svelte';
import { cdp, page, server } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	skeletonTexts,
	withSortedAttributes,
	type primerMarkup
} from '../../testing/SkeletonTextMarkup.js';
import SkeletonTextHolding from './SkeletonTextHolding.test.svelte';

async function draw(props: ComponentProps<typeof SkeletonTextHolding> = {}) {
	const drawn = await render(SkeletonTextHolding, { 'data-testid': 'skeleton-text', ...props });
	const lines = () => [...drawn.container.querySelectorAll<HTMLElement>('.SkeletonText')];
	return { ...drawn, lines, style: (line = 0) => getComputedStyle(lines()[line]) };
}

const skeleton = page.getByTestId('skeleton-text');

// In light, --skeletonLoader-bgColor.
const gray = 'rgba(129, 139, 152, 0.1)';
const none = 'rgba(0, 0, 0, 0)';

// Each size, with the names of the size and line height of its text, and its corners.
const sizes = [
	['display', 'display-size', 'display-lineHeight', '6px'],
	['titleLarge', 'title-size-large', 'title-lineHeight-large', '6px'],
	['titleMedium', 'title-size-medium', 'title-lineHeight-medium', '3px'],
	['titleSmall', 'title-size-small', 'title-lineHeight-small', '3px'],
	['subtitle', 'subtitle-size', 'subtitle-lineHeight', '3px'],
	['bodyLarge', 'body-size-large', 'body-lineHeight-large', '3px'],
	['bodyMedium', 'body-size-medium', 'body-lineHeight-medium', '3px'],
	['bodySmall', 'body-size-small', 'body-lineHeight-small', '3px']
] as const;

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(() => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('style');
});

describe('SkeletonText', () => {
	it('renders with the custom className', async () => {
		const { lines } = await draw({ class: 'test-class' });
		expect(lines()[0]).toHaveClass('SkeletonText', 'test-class');
	});

	it('should support spreading extra props on the outermost element', async () => {
		await draw();
		await expect.element(skeleton).toHaveAttribute('data-testid', 'skeleton-text');
	});

	it.each([
		['display', '40px', '6px'],
		['titleLarge', '32px', '6px'],
		['bodySmall', '12px', '3px']
	] as const)('renders the %s size and shape', async (size, height, borderRadius) => {
		await draw({ size });
		await expect.element(skeleton).toHaveStyle({ height, borderRadius });
	});

	it('should render with the correct size attribute', async () => {
		await draw({ size: 'display' });
		await expect.element(skeleton).toHaveAttribute('data-text-skeleton-size', 'display');
	});

	it('should render the correct number of lines', async () => {
		await draw({ lines: 3 });
		expect(skeleton.all()).toHaveLength(3);
	});

	it('should apply maxWidth style', async () => {
		await draw({ maxWidth: '200px' });
		await expect.element(skeleton).toHaveStyle({ maxWidth: '200px' });
	});

	it('renders data-component="SkeletonText" for a single line', async () => {
		await draw();
		await expect.element(skeleton).toHaveAttribute('data-component', 'SkeletonText');
	});

	it('renders data-component="multilineContainer" for the multiline wrapper', async () => {
		const { lines } = await draw({ lines: 3 });
		expect(lines()[0].parentElement).toHaveAttribute('data-component', 'multilineContainer');
	});

	it('renders multiline children as SkeletonBox instances', async () => {
		await draw({ lines: 3 });
		const children = skeleton.all();
		expect(children).toHaveLength(3);
		for (const child of children) {
			await expect.element(child).toHaveAttribute('data-component', 'SkeletonText');
		}
	});

	it('preserves multiline sizing and loading appearance', async () => {
		const { lines } = await draw({ lines: 3, size: 'display' });
		expect(lines()).toHaveLength(3);
		for (const line of lines()) {
			expect(line).toHaveStyle({ height: '40px', borderRadius: '6px' });
			// The shimmer layer paints the loading appearance
			const shimmer = getComputedStyle(line, '::before');
			expect(shimmer.backgroundColor).not.toBe(none);
			expect(shimmer.animationName).not.toBe('none');
		}
	});

	it('preserves dimension overrides and inline styles', async () => {
		await draw({ height: 32, width: 200, style: 'height: 24px' });
		await expect.element(skeleton).toHaveStyle({ height: '24px', width: '200px' });
	});
});

describe("SkeletonText, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(skeletonTexts)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(SkeletonTextHolding, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(shape as keyof typeof primerMarkup))
			);
		});
	}

	it.each(sizes)(
		'is as high as a line of text, with its margins: %s',
		async (size, fontSize, lineHeight, corner) => {
			// Primer gives several sizes one line height.
			document.documentElement.style.setProperty(`--text-${lineHeight}`, '1.3');
			const { container, style } = await draw({ size });
			// So its margins count in the container's height.
			container.style.display = 'flow-root';
			const text = document.createElement('div');
			text.style.fontSize = `var(--text-${fontSize})`;
			text.style.lineHeight = `var(--text-${lineHeight})`;
			text.textContent = 'text';
			document.body.append(text);
			const { fontSize: high } = getComputedStyle(text);
			expect(container.getBoundingClientRect().height).toBeCloseTo(
				text.getBoundingClientRect().height,
				1
			);
			text.remove();
			expect(style().height).toBe(high);
			expect(style().borderTopLeftRadius).toBe(corner);
		}
	);

	it('has a shorter last line, and wider spaces between lines than around them', async () => {
		const { container, lines, style } = await draw({ lines: 3, size: 'titleSmall' });
		container.style.width = '400px';
		const boxes = lines().map((line) => line.getBoundingClientRect());
		expect(boxes.map(({ width }) => width)).toEqual([400, 400, 260]);
		// 16px of text on a line of 24px: 4px above it, and 16px between two.
		expect(lines().map((_, line) => style(line).marginTop)).toEqual(['4px', '4px', '4px']);
		expect(lines().map((_, line) => style(line).marginBottom)).toEqual(['16px', '16px', '0px']);
		expect(boxes[1].top - boxes[0].bottom).toBeCloseTo(16, 1);
		// The wrapper holds the first line's margin.
		const wrapper = lines()[0].parentElement!.getBoundingClientRect();
		expect(boxes[0].top - wrapper.top).toBeCloseTo(4.1, 1);
		expect(wrapper.bottom - boxes[2].bottom).toBeCloseTo(0.1, 1);
		// However narrow the page is.
		container.style.width = '40px';
		expect(lines()[2].getBoundingClientRect().width).toBe(50);
	});

	it.each([1, 2])('keeps to a max-width in its style, or its maxWidth first: %s', async (lines) => {
		const { container, rerender } = await draw({ lines, style: 'max-width: 200px' });
		const width = () => container.firstElementChild!.getBoundingClientRect().width;
		expect(width()).toBe(200);
		await rerender({ maxWidth: 100 });
		expect(width()).toBe(100);
		await rerender({ maxWidth: undefined, style: undefined });
		expect(width()).toBe(container.clientWidth);
	});

	it('follows its number of lines, with its ref on the last', async () => {
		const told = vi.fn();
		const { lines, rerender } = await draw({ told });
		for (const number of [1, 2, 4, 1, 3]) {
			await rerender({ lines: number });
			expect(lines()).toHaveLength(number);
			expect(told.mock.lastCall![0]).toBe(lines()[number - 1]);
		}
	});

	it.each([1, 2])('shimmers, by a layer behind what it holds: %s', async (lines) => {
		expect(window.matchMedia('(prefers-reduced-motion: no-preference)').matches).toBe(true);
		const { lines: drawn, style } = await draw({ lines, width: 200, height: 40, text: 'inside' });
		expect(style().backgroundColor).toBe(none);
		expect(style().overflow).toBe('hidden');
		expect(style().position).toBe('relative');
		expect(style().isolation).toBe('isolate');
		const shimmer = getComputedStyle(drawn()[0], '::before');
		expect(shimmer.backgroundColor).toBe(gray);
		expect(shimmer.position).toBe('absolute');
		expect([shimmer.left, shimmer.width]).toEqual(['-400px', '600px']);
		expect([shimmer.top, shimmer.height]).toEqual(['0px', '40px']);
		expect(shimmer.zIndex).toBe('-1');
		expect(shimmer.maskImage).toMatch(/^linear-gradient\(75deg/);
		expect(shimmer.maskSize).toMatch(/^(66\.6\d+%|calc\(66\.6\d+%\)) 100%$/);
		expect(shimmer.animationName).toMatch(/shimmer$/);
		expect(shimmer.animationDuration).toBe('1s');
		expect(shimmer.animationIterationCount).toBe('infinite');
	});

	it('moves its layer by one tile of its mask, from left to right', async () => {
		const { lines } = await draw({ width: 200 });
		const [animation, ...others] = lines()[0].getAnimations({ subtree: true });
		expect(others).toEqual([]);
		animation.pause();
		const at = (ms: number) => {
			animation.currentTime = ms;
			return new DOMMatrix(getComputedStyle(lines()[0], '::before').transform).m41;
		};
		expect(at(0)).toBe(0);
		expect(at(999.99)).toBeCloseTo(400, 0);
	});

	describe.runIf(server.browser === 'chromium')('for a reader who asks for', () => {
		afterEach(async () => {
			await cdp().send('Emulation.setEmulatedMedia', { features: [] });
		});

		const ask = (name: string, value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name, value }] });

		it('less motion, is gray and still', async () => {
			await ask('prefers-reduced-motion', 'reduce');
			const { lines, style } = await draw();
			expect(style().backgroundColor).toBe(gray);
			expect(getComputedStyle(lines()[0], '::before').content).toBe('none');
			expect(lines()[0].getAnimations({ subtree: true })).toEqual([]);
		});

		it('their own colors, is outlined', async () => {
			const { style } = await draw();
			expect(style().outlineStyle).toBe('none');
			await ask('forced-colors', 'active');
			expect(style().outlineStyle).toBe('solid');
			expect(style().outlineWidth).toBe('1px');
			expect(style().outlineOffset).toBe('-1px');
			// Transparent is drawn in the color of text.
			expect(style().outlineColor).toBe('rgb(0, 0, 0)');
		});
	});
});
