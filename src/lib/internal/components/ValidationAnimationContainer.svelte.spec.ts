// @primer/react 38.50.0's own tests
// (packages/react/src/internal/components/ValidationAnimationContainer.test.tsx), case by case, and
// tests of the stylesheet, which Primer checks by screenshot.
import { flushSync } from 'svelte';
import { cdp, page, server } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Shown from './Shown.test.svelte';

afterEach(() => {
	document.getElementById('page-style')?.remove();
});

describe('ValidationAnimationContainer', () => {
	it('renders with the custom className', async () => {
		const { container } = await render(Shown, { show: true, class: 'test-class' });
		expect(container.getElementsByClassName('test-class')).toHaveLength(1);
	});

	it('renders children when show is true', async () => {
		await render(Shown, { show: true });
		await expect.element(page.getByText('content', { exact: true })).toBeInTheDocument();
	});

	it('does not render children when show is false initially', async () => {
		const { container } = await render(Shown, { show: false });
		expect(container).not.toHaveTextContent('content');
	});

	it('renders children after show transitions to true', async () => {
		const { container, rerender } = await render(Shown, { show: false });
		expect(container).not.toHaveTextContent('content');

		await rerender({ show: true });
		await expect.element(page.getByText('content', { exact: true })).toBeInTheDocument();
	});

	// Primer counts React's commits; a Svelte component has no render to count, so this checks that
	// what it holds is drawn in the same update as the change of `show`.
	it('draws what it holds in the same update as show turns true', async () => {
		const { container, rerender } = await render(Shown, { show: false });
		void rerender({ show: true });
		flushSync();
		expect(container).toHaveTextContent('content');
	});
});

describe("ValidationAnimationContainer, beyond Primer's tests", () => {
	async function shown(props: { show: boolean }) {
		const drawn = await render(Shown, props);
		const outer = () => drawn.container.firstElementChild as HTMLElement | null;
		const animation = () => outer()?.firstElementChild as HTMLElement | null;
		return { ...drawn, outer, animation };
	}

	/** Puts a stylesheet in the page for one test. */
	function addStyle(text: string) {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = text;
		document.head.append(style);
	}

	// It takes 170 ms, which a busy browser can need for one step of a test. Its end would then put away what
	// the test expects to see.
	const neverEnds = () => addStyle('[data-show] { animation-duration: 1000s !important; }');

	it('slides and fades in what it holds, clipped by a box of its full height', async () => {
		const { outer, animation } = await shown({ show: true });
		expect(getComputedStyle(outer()!).overflow).toBe('hidden');
		expect(outer()!.getBoundingClientRect().height).toBe(
			animation()!.getBoundingClientRect().height
		);
		expect(animation()).toHaveAttribute('data-show', '');
		const style = getComputedStyle(animation()!);
		expect(style.animationName).toMatch(/fadeIn/);
		expect(style.animationDuration).toBe('0.17s');
		expect(style.animationTimingFunction).toBe('cubic-bezier(0.44, 0.74, 0.36, 1)');
		const keyframes = animation()!.getAnimations()[0].effect as KeyframeEffect;
		expect(keyframes.getKeyframes().map(({ opacity, transform }) => [opacity, transform])).toEqual([
			['0', 'translateY(-100%)'],
			['1', 'translateY(0px)']
		]);
	});

	it('keeps what it held, in a box of no height, after show turns false, until it has finished', async () => {
		neverEnds();
		const { container, outer, animation, rerender } = await shown({ show: true });
		await rerender({ show: false });
		expect(container).toHaveTextContent('content');
		expect(animation()).not.toHaveAttribute('data-show');
		expect(getComputedStyle(animation()!).animationName).toBe('none');
		expect(outer()!.getBoundingClientRect().height).toBe(0);

		animation()!.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		flushSync();
		expect(container).not.toHaveTextContent('content');
	});

	it('keeps what it held after show turns false, having started hidden', async () => {
		neverEnds();
		const { container, animation, rerender } = await shown({ show: false });
		await rerender({ show: true });
		await rerender({ show: false });
		expect(container).toHaveTextContent('content');
		animation()!.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		flushSync();
		expect(container).not.toHaveTextContent('content');
	});

	it('keeps what it holds when its animation finishes while it is shown, and after', async () => {
		neverEnds();
		const { container, animation, rerender } = await shown({ show: true });
		animation()!.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		flushSync();
		expect(container).toHaveTextContent('content');
		// As in Primer: it is put away only when an animation ends after show turns false.
		await rerender({ show: false });
		expect(container).toHaveTextContent('content');
	});

	it("isn't outranked by one class of the app's own", async () => {
		addStyle('.mine { overflow: visible; height: 40px; }');
		const drawn = await render(Shown, { show: true, class: 'mine' });
		const outer = drawn.container.firstElementChild!;
		expect(getComputedStyle(outer).overflow).toBe('hidden');
		expect(getComputedStyle(outer).height).not.toBe('40px');
	});

	it.runIf(server.browser === 'chromium')(
		"doesn't move when the reader asks for less motion",
		async () => {
			await cdp().send('Emulation.setEmulatedMedia', {
				features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
			});
			try {
				const { animation } = await shown({ show: true });
				expect(getComputedStyle(animation()!).animationName).toBe('none');
			} finally {
				await cdp().send('Emulation.setEmulatedMedia', { features: [] });
			}
		}
	);
});
