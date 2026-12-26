// @primer/react 38.50.0's own tests (packages/react/src/Spinner/Spinner.test.tsx), case by case,
// and tests of the animation, which Primer checks by screenshot. Where Primer's act() lets React
// draw, flushSync() lets Svelte.
import '@primer/primitives/dist/css/base/motion/motion.css';
import { flushSync } from 'svelte';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Spinner from './Spinner.svelte';
import type { SpinnerProps } from './types.js';

async function draw(props: SpinnerProps = {}) {
	const { container, rerender, unmount } = await render(Spinner, props);
	return { container, rerender, unmount, svg: () => container.querySelector('svg') };
}

describe('Spinner', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const animated = document.getElementsByClassName('SpinnerAnimation');
		expect(animated).toHaveLength(1);
		expect(animated[0]).toHaveClass('test-class');
	});

	it('should label the spinner with default loading text', async () => {
		await draw();
		await expect.element(page.getByLabelText('Loading')).toBeInTheDocument();
	});

	it('renders data-component attribute on the outermost element', async () => {
		const { container } = await draw();
		expect(container.firstElementChild).toHaveAttribute('data-component', 'Spinner');
	});

	it('should label the spinner with with custom loading text', async () => {
		await draw({ srText: 'Custom loading text' });
		await expect.element(page.getByLabelText('Custom loading text')).toBeInTheDocument();
	});

	it('should not label the spinner with with loading text when `srText` is set to `null`', async () => {
		const { svg } = await draw({ srText: null });
		expect(page.getByLabelText('Loading').query()).toBeNull();
		expect(svg()).not.toHaveAttribute('aria-labelledby');
		expect(document.body).not.toHaveTextContent('Loading');
	});

	it('should use `aria-label` over `srText` if `aria-label` is provided', async () => {
		const { svg } = await draw({ 'aria-label': 'Test label' });
		await expect.element(page.getByLabelText('Test label')).toBeInTheDocument();
		expect(svg()).not.toHaveAttribute('aria-labelledby');
	});

	it('should respect size arguments', async () => {
		const expectSize = async (input: SpinnerProps['size'], expectedSize: string) => {
			const { svg, unmount } = await draw({ size: input });
			expect(svg()?.getAttribute('height')).toEqual(expectedSize);
			expect(svg()?.getAttribute('width')).toEqual(expectedSize);
			await unmount();
		};

		// default: medium
		await expectSize(undefined, '32px');
		await expectSize('small', '16px');
		await expectSize('medium', '32px');
		await expectSize('large', '64px');
	});

	it('names its label by an id the label carries', async () => {
		const { svg } = await draw();
		const id = svg()?.getAttribute('aria-labelledby');
		expect(id).toBeTruthy();
		expect(document.getElementById(id ?? '')).toHaveTextContent('Loading');
		expect(document.getElementById(id ?? '')).toHaveClass('VisuallyHidden');
	});

	it('gives each spinner its own label id', async () => {
		const first = (await draw()).svg()?.getAttribute('aria-labelledby');
		const second = (await draw()).svg()?.getAttribute('aria-labelledby');
		expect(first).not.toBe(second);
	});

	it('passes data attributes to the svg', async () => {
		const { svg } = await draw({ 'data-testid': 'saving' });
		expect(svg()).toHaveAttribute('data-testid', 'saving');
	});

	it('turns once a second, without end', async () => {
		const style = getComputedStyle((await draw()).svg() as SVGSVGElement);
		expect(style.animationName).toMatch(/rotate-keyframes/);
		expect(style.animationDuration).toBe('1s');
		// --base-easing-linear
		expect(style.animationTimingFunction).toBe('cubic-bezier(0, 0, 1, 1)');
		expect(style.animationIterationCount).toBe('infinite');
	});

	it('turns in step with every other spinner, whenever it was drawn', async () => {
		expect(window.matchMedia('(prefers-reduced-motion: no-preference)').matches).toBe(true);
		const before = performance.now();
		const svg = (await draw({ style: 'color: red' })).svg() as SVGSVGElement;
		const after = performance.now();
		// Its animation starts as far back as the clock was into a turn when it was drawn, so it is
		// where a spinner drawn at time 0 would be.
		const delay = parseFloat(svg.style.animationDelay);
		expect(delay).toBeLessThanOrEqual(0);
		expect(delay).toBeGreaterThan(-1000);
		// How far into a turn it starts, less how far the clock was before it was drawn: from 0 up to
		// the time it took to draw. The difference is taken across the turn's end, so a clock past it
		// counts from 0 again. Chromium keeps the delay to 0.001ms, so either end may be off by that.
		const rounding = 0.001;
		let sinceBefore = (-delay - (before % 1000)) % 1000;
		if (sinceBefore < -500) sinceBefore += 1000;
		if (sinceBefore > 500) sinceBefore -= 1000;
		expect(sinceBefore).toBeGreaterThanOrEqual(-rounding);
		expect(sinceBefore).toBeLessThanOrEqual(after - before + rounding);
		// And the style it is given stays.
		expect(svg).toHaveStyle({ color: 'rgb(255, 0, 0)' });
	});

	describe('delay behavior', () => {
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.restoreAllMocks();
			vi.useRealTimers();
		});

		it('should render immediately when delay is false', async () => {
			const { svg } = await draw({ delay: false });
			expect(svg()).toBeInTheDocument();
		});

		it('should render immediately when no delay is provided', async () => {
			const { svg } = await draw();
			expect(svg()).toBeInTheDocument();
		});

		it.each([true, 'short', 'long', 500] as const)(
			'should not render immediately when delay is %s',
			async (delay) => {
				const { svg } = await draw({ delay });
				expect(svg()).toBeNull();
			}
		);

		it.each([
			[1000, true],
			[300, 'short'],
			[1000, 'long'],
			[500, 500]
		] as const)('should render after %sms when delay is %s', async (ms, delay) => {
			const { svg } = await draw({ delay });

			// Not visible initially
			expect(svg()).toBeNull();

			// Advance timers by less than the delay
			vi.advanceTimersByTime(ms - 50);
			flushSync();

			// Still not visible
			expect(svg()).toBeNull();

			// Advance timers to complete the delay
			vi.advanceTimersByTime(50);
			flushSync();

			// Now it should be visible
			expect(svg()).toBeInTheDocument();
		});

		it.each([true, 'short', 'long', 500] as const)(
			'should cleanup timeout on unmount when delay is %s',
			async (delay) => {
				const { unmount } = await draw({ delay });

				// Unmount before the delay completes
				await unmount();
				expect(vi.getTimerCount()).toBe(0);

				// Advance timers to see if there are any side effects
				vi.advanceTimersByTime(1000);
				flushSync();
				expect(document.querySelector('svg')).toBeNull();
			}
		);

		it.each([undefined, false, 0])(
			'is drawn at once when its delay becomes %s while it waits, in step with every other',
			async (delay) => {
				const { rerender, svg } = await draw({ delay: 'short' });
				vi.advanceTimersByTime(100);
				flushSync();
				expect(svg()).toBeNull();
				await rerender({ delay });
				expect(svg()).toBeInTheDocument();
				expect(vi.getTimerCount()).toBe(0);
				const other = await draw();
				expect(svg()!.style.animationDelay).toBe(other.svg()!.style.animationDelay);
			}
		);

		it('stays once it is drawn, whatever its delay becomes', async () => {
			const { rerender, svg } = await draw();
			const drawn = svg()!;
			for (const delay of ['short', undefined] as const) {
				await rerender({ delay });
				vi.advanceTimersByTime(350);
				flushSync();
				expect(svg()).toBe(drawn);
			}
		});

		it('keeps its step when its delay is taken away once it is drawn', async () => {
			const { rerender, svg } = await draw({ delay: 'short' });
			vi.advanceTimersByTime(300);
			flushSync();
			const { animationDelay } = svg()!.style;
			expect(animationDelay).not.toBe('');
			vi.advanceTimersByTime(130);
			await rerender({ delay: undefined });
			expect(svg()!.style.animationDelay).toBe(animationDelay);
		});
	});
});
