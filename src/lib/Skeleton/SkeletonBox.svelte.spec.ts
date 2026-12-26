// @primer/react 38.50.0's own tests (packages/react/src/Skeleton/__tests__/SkeletonBox.test.tsx), case
// by case, and tests of the markup, of the stylesheet, which Primer checks by screenshot, and of
// where the port departs from Primer. Where Primer's act() lets React draw, flushSync() lets Svelte.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { cdp, server } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	skeletonBoxes,
	withSortedAttributes
} from '../../testing/SkeletonBoxMarkup.js';
import serverMarkup from '../../testing/SkeletonBoxes.server.txt?raw';
import SkeletonBoxes from './SkeletonBoxes.test.svelte';
import SkeletonBoxText from './SkeletonBoxText.test.svelte';
import type { SkeletonBoxProps } from './types.js';

async function draw(props: SkeletonBoxProps & { text?: string } = {}) {
	const drawn = await render(SkeletonBoxText, props);
	const box = () => drawn.container.querySelector<HTMLElement>('.SkeletonBox');
	return { ...drawn, box, style: () => getComputedStyle(box()!) };
}

// Lets the time pass, and Svelte draw what follows from it.
function wait(ms: number) {
	vi.advanceTimersByTime(ms);
	flushSync();
}

// In light, --skeletonLoader-bgColor.
const gray = 'rgba(129, 139, 152, 0.1)';
const none = 'rgba(0, 0, 0, 0)';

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
});

describe('SkeletonBox', () => {
	it('renders with the custom className', async () => {
		const { box } = await draw({ class: 'test-class' });
		expect(box()).toHaveClass('SkeletonBox', 'test-class');
	});

	it('renders data-component attribute', async () => {
		const { box } = await draw();
		expect(box()).toHaveAttribute('data-component', 'SkeletonBox');
	});

	it('uses the default size when size is not provided', async () => {
		const { box } = await draw({ width: 200, height: 100 });
		expect(box()).toHaveStyle({ height: '100px' });
		expect(box()).toHaveStyle({ width: '200px' });
	});

	describe('delay behavior', () => {
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.restoreAllMocks();
			vi.useRealTimers();
		});

		it('should render immediately when no delay is provided', async () => {
			const { box } = await draw();
			expect(box()).toBeInTheDocument();
		});

		it.each(['short', 'long', 500] as const)(
			'should not render immediately when delay is %s',
			async (delay) => {
				const { box } = await draw({ delay });
				expect(box()).toBeNull();
			}
		);

		it.each([
			[300, 'short'],
			[1000, 'long'],
			[500, 500]
		] as const)('should render after %sms when delay is %s', async (ms, delay) => {
			const { box } = await draw({ delay });

			// Not visible initially
			expect(box()).toBeNull();

			// Advance timers by less than the delay
			wait(ms - 50);

			// Still not visible
			expect(box()).toBeNull();

			// Advance timers to complete the delay
			wait(50);

			// Now it should be visible
			expect(box()).toBeInTheDocument();
		});

		it.each(['short', 'long', 500] as const)(
			'should cleanup timeout on unmount when delay is %s',
			async (delay) => {
				const { unmount } = await draw({ delay });

				// Unmount before the delay completes
				await unmount();
				expect(vi.getTimerCount()).toBe(0);

				// Advance timers to see if there are any side effects
				wait(1000);
				expect(document.querySelector('.SkeletonBox')).toBeNull();
			}
		);

		it.each([undefined, 0])(
			'is drawn at once when its delay becomes %s while it waits',
			async (delay) => {
				const { box, rerender } = await draw({ delay: 'short' });
				wait(100);
				expect(box()).toBeNull();
				await rerender({ delay });
				expect(box()).toBeInTheDocument();
				expect(vi.getTimerCount()).toBe(0);
			}
		);

		it('waits out a new delay from the start', async () => {
			const { box, rerender } = await draw({ delay: 'short' });
			wait(250);
			await rerender({ delay: 500 });
			wait(450);
			expect(box()).toBeNull();
			wait(50);
			expect(box()).toBeInTheDocument();
		});

		it('stays once it is drawn, whatever its delay becomes', async () => {
			const { box, rerender } = await draw();
			const drawn = box();
			expect(drawn).toBeInTheDocument();
			await rerender({ delay: 'long' });
			expect(box()).toBe(drawn);
			wait(1000);
			expect(box()).toBe(drawn);
			await rerender({ delay: undefined });
			expect(box()).toBe(drawn);
		});
	});
});

describe("SkeletonBox, beyond Primer's tests", () => {
	describe('its markup', () => {
		// The clock stands still, so one with a delay still waits, however long the test takes.
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.useRealTimers();
		});

		for (const [shape, props] of Object.entries(skeletonBoxes)) {
			it(`draws Primer's markup: ${shape}`, async () => {
				const { container } = await render(SkeletonBoxText, props);
				expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
					withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
				);
			});
		}
	});

	it('is a line high and as wide as what it is in, with rounded corners', async () => {
		const { box, container, style } = await draw();
		expect(style().display).toBe('block');
		expect(style().height).toBe('16px');
		expect(box()!.offsetWidth).toBe(container.clientWidth);
		expect(style().borderTopLeftRadius).toBe('3px');
	});

	it('follows its size and style as they change', async () => {
		const { box, rerender, style } = await draw({ height: 100, width: '50%' });
		await rerender({ height: '2rem', width: 80 });
		expect([style().height, style().width]).toEqual(['32px', '80px']);
		await rerender({ style: 'height: 8px' });
		expect([style().height, style().width]).toEqual(['8px', '80px']);
		await rerender({ height: undefined, width: undefined, style: undefined });
		expect(style().height).toBe('16px');
		expect(box()!.style).toHaveLength(0);
	});

	it('shimmers, by a layer behind what it holds, three times as wide', async () => {
		expect(window.matchMedia('(prefers-reduced-motion: no-preference)').matches).toBe(true);
		const { box, style } = await draw({ width: 200, height: 40, text: 'inside' });
		expect(style().backgroundColor).toBe(none);
		expect(style().overflow).toBe('hidden');
		expect(style().position).toBe('relative');
		expect(style().isolation).toBe('isolate');
		const shimmer = getComputedStyle(box()!, '::before');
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
		const { box } = await draw({ width: 200 });
		const [animation, ...others] = box()!.getAnimations({ subtree: true });
		expect(others).toEqual([]);
		animation.pause();
		const at = (ms: number) => {
			animation.currentTime = ms;
			return new DOMMatrix(getComputedStyle(box()!, '::before').transform).m41;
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
			const { box, style } = await draw();
			expect(style().backgroundColor).toBe(gray);
			expect(getComputedStyle(box()!, '::before').content).toBe('none');
			expect(box()!.getAnimations({ subtree: true })).toEqual([]);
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

	it('hydrates the box the server drew, and draws one with a delay after it', async () => {
		const target = document.createElement('div');
		target.innerHTML = serverMarkup;
		document.body.append(target);
		const drawnOnServer = target.querySelector('#now');
		expect(drawnOnServer).not.toBeNull();
		const page = hydrate(SkeletonBoxes, { target });
		flushSync();
		expect(target.querySelector('#now')).toBe(drawnOnServer);
		expect(target.querySelector('#later')).toBeNull();
		await expect.poll(() => target.querySelector('#later')).toBeInTheDocument();
		await unmount(page);
		target.remove();
	});
});
