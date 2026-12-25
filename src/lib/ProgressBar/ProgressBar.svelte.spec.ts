// @primer/react 38.50.0's own tests (packages/react/src/ProgressBar/ProgressBar.test.tsx), case by
// case, and tests of the markup, of the stylesheet, which Primer checks by screenshot, and of where
// the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	bars,
	primerMarkup,
	withSortedAttributes,
	type BarProps
} from '../../testing/ProgressBarMarkup.js';
import Bar from './Bar.test.svelte';

async function draw(props: BarProps) {
	const drawn = await render(Bar, props);
	const track = drawn.container.querySelector<HTMLElement>('.ProgressBarContainer');
	if (!track) throw new Error('No ProgressBar drawn');
	return { ...drawn, track, items: () => [...track.children] as HTMLElement[] };
}

const background = (element: Element, pseudo?: string) =>
	getComputedStyle(element, pseudo).backgroundColor;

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
	document.getElementById('name')?.remove();
});

describe('ProgressBar', () => {
	it('renders with the custom className', async () => {
		const { track, items } = await draw({ class: 'test-class', items: [{ class: 'item-class' }] });
		expect(track).toHaveClass('ProgressBarContainer', 'test-class');
		expect(items()[0]).toHaveClass('ProgressBarItem', 'item-class');
	});

	it('renders data-component attributes for ProgressBar and ProgressBar.Item', async () => {
		await draw({ progress: 50, 'aria-label': 'Upload test.png', 'data-testid': 'single-progress' });
		const singleProgress = page.getByTestId('single-progress');
		await expect.element(singleProgress).toHaveAttribute('data-component', 'ProgressBar');
		await expect
			.element(singleProgress.getByRole('progressbar'))
			.toHaveAttribute('data-component', 'ProgressBar.Item');

		await draw({
			'aria-label': 'Upload test.png',
			'data-testid': 'multi-progress',
			items: [{ progress: 80 }]
		});
		const multiProgress = page.getByTestId('multi-progress');
		await expect.element(multiProgress).toHaveAttribute('data-component', 'ProgressBar');
		await expect
			.element(multiProgress.getByRole('progressbar'))
			.toHaveAttribute('data-component', 'ProgressBar.Item');
	});

	it.each(['small', 'default', 'large'] as const)(
		'respects the "barSize" prop: %s',
		async (barSize) => {
			const { track } = await draw({ progress: 80, barSize, 'aria-label': 'Upload test.png' });
			expect(track).toHaveAttribute('data-progress-bar-size', barSize);
		}
	);

	it('respects the "inline" prop', async () => {
		await draw({ progress: 80, barSize: 'small', 'aria-label': 'Upload test.png', inline: true });
		await expect
			.element(page.getByRole('progressbar').element().parentElement)
			.toHaveAttribute('data-progress-display', 'inline');
	});

	it('passed the `aria-label` down to the progress bar', async () => {
		await draw({ progress: 80, 'aria-label': 'Upload test.png' });
		await expect
			.element(page.getByRole('progressbar'))
			.toHaveAttribute('aria-label', 'Upload test.png');
		await expect.element(page.getByLabelText('Upload test.png')).toBeInTheDocument();
	});

	it('passed the `aria-valuenow` down to the progress bar', async () => {
		await draw({ progress: 80, 'aria-valuenow': 80 });
		await expect.element(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '80');
	});

	it('passed the `aria-valuetext` down to the progress bar', async () => {
		await draw({ 'aria-valuetext': '80 percent' });
		await expect
			.element(page.getByRole('progressbar'))
			.toHaveAttribute('aria-valuetext', '80 percent');
	});

	it('does not pass the `aria-label` down to the progress bar if there are multiple items', async () => {
		await draw({ 'aria-label': 'Upload test.png', items: [{ progress: 80 }] });
		await expect.element(page.getByRole('progressbar')).not.toHaveAttribute('aria-label');
	});

	it('passes aria attributes to the progress bar item', async () => {
		await draw({ items: [{ progress: 50, 'aria-label': 'Progress' }] });
		await expect.element(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
		await expect.element(page.getByRole('progressbar')).toHaveAttribute('aria-label', 'Progress');
	});

	it('provides `aria-valuenow` to the progress bar item if it is not already provided', async () => {
		await draw({ progress: 50 });
		await expect.element(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
	});

	it('applies `0` as a value for `aria-valuenow`', async () => {
		await draw({ progress: 0, 'aria-valuenow': 0, 'aria-label': 'Upload text.png' });
		await expect.element(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
	});

	describe('bg prop', () => {
		const itemVariable = (item: HTMLElement, name: string) => item.style.getPropertyValue(name);

		it('applies default success bg color when no bg prop is provided', async () => {
			const { items } = await draw({ progress: 50 });
			expect(itemVariable(items()[0], '--progress-bg')).toBe('var(--bgColor-success-emphasis)');
		});

		it.each(['danger', 'severe', 'sponsor', 'done', 'accent', 'success', 'neutral', 'attention'])(
			'applies custom bg color when bg prop is provided: %s',
			async (color) => {
				const { items } = await draw({ progress: 50, bg: `${color}.emphasis` });
				expect(itemVariable(items()[0], '--progress-bg')).toBe(`var(--bgColor-${color}-emphasis)`);
			}
		);

		it('applies bg color to ProgressBar.Item when used in multi-item setup', async () => {
			const { items } = await draw({
				'aria-label': 'Upload test.png',
				items: [
					{ progress: 30, bg: 'danger.emphasis', 'aria-label': 'Danger item' },
					{ progress: 20, bg: 'success.emphasis', 'aria-label': 'Success item' }
				]
			});
			expect(items().map((item) => itemVariable(item, '--progress-bg'))).toEqual([
				'var(--bgColor-danger-emphasis)',
				'var(--bgColor-success-emphasis)'
			]);
		});

		it('handles bg values without emphasis gracefully', async () => {
			const { items } = await draw({ progress: 50, bg: 'danger' });
			expect(itemVariable(items()[0], '--progress-bg')).toBe('var(--bgColor-danger-emphasis)');
		});

		it('preserves progress width regardless of bg color', async () => {
			const { items } = await draw({ progress: 75, bg: 'danger.emphasis' });
			expect(itemVariable(items()[0], '--progress-width')).toBe('75%');
			expect(itemVariable(items()[0], '--progress-bg')).toBe('var(--bgColor-danger-emphasis)');
		});
	});
});

describe("ProgressBar, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(bars)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(Bar, props);
			const markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup], shape);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(withSortedAttributes(markup));
		});
	}

	it.each([
		['small', 5],
		['default', 8],
		['large', 10]
	] as const)('is as high as its barSize: %s', async (barSize, height) => {
		const { track, items } = await draw({ progress: 50, barSize, style: 'width: 200px' });
		expect(getComputedStyle(track).display).toBe('flex');
		expect(track.getBoundingClientRect().height).toBe(height);
		expect(items()[0].getBoundingClientRect().height).toBe(height);
		expect(items()[0].getBoundingClientRect().width).toBe(100);
	});

	it('draws its track, and each item in its color, two pixels apart', async () => {
		const { track, items } = await draw({
			inline: true,
			style: 'width: 200px',
			items: [{ progress: 30 }, { progress: 20, bg: 'danger.emphasis' }, { progress: 0 }]
		});
		const style = getComputedStyle(track);
		expect(style.display).toBe('inline-flex');
		expect(style.backgroundColor).toBe('rgb(209, 217, 224)');
		expect(style.borderTopLeftRadius).toBe('3px');
		expect(items().map((item) => background(item))).toEqual([
			'rgb(31, 136, 61)',
			'rgb(207, 34, 46)',
			'rgb(31, 136, 61)'
		]);
		const left = track.getBoundingClientRect().left;
		const boxes = items().map((item) => item.getBoundingClientRect());
		expect(boxes.map((box) => [box.left - left, box.width])).toEqual([
			[0, 60],
			[62, 40],
			[104, 0]
		]);
	});

	it('follows its progress, and what it is drawn from, as they change', async () => {
		const { track, items, rerender } = await draw({ progress: 10, style: 'width: 200px' });
		await rerender({ progress: '75' });
		expect(items()[0].getBoundingClientRect().width).toBe(150);
		expect(items()[0]).toHaveAttribute('aria-valuenow', '75');
		await rerender({ progress: undefined, items: [{ progress: 10 }, { progress: 20 }] });
		expect(track).not.toBeInTheDocument();
		expect(page.getByRole('progressbar').elements()).toHaveLength(2);
	});

	it.each<[string, BarProps]>([
		['its own', { progress: 50 }],
		['the items it is given', { items: [{ progress: 30 }, { progress: 20 }] }]
	])('animates %s', async (_, props) => {
		const { items, rerender } = await draw({ ...props, animated: true });
		for (const item of items()) {
			const shimmer = getComputedStyle(item, '::before');
			expect(shimmer.animationName).toMatch(/shimmer$/);
			expect(shimmer.backgroundColor).toBe('rgb(31, 136, 61)');
			expect(background(item)).toBe('rgba(0, 0, 0, 0)');
		}
		await rerender({ animated: false });
		for (const item of items()) {
			expect(getComputedStyle(item, '::before').content).toBe('none');
			expect(background(item)).toBe('rgb(31, 136, 61)');
		}
	});

	it("leaves an item's own data-animated as it is", async () => {
		const { items } = await draw({
			animated: true,
			items: [{ progress: 30, 'data-animated': false }, { progress: 20 }]
		});
		expect(items().map((item) => item.dataset.animated)).toEqual(['false', 'true']);
	});

	it('is named and described by what aria-labelledby and aria-describedby point to', async () => {
		const name = Object.assign(document.createElement('p'), { id: 'name', textContent: 'Upload' });
		document.body.append(name);
		const { items } = await draw({
			progress: 50,
			'aria-labelledby': 'name',
			'aria-describedby': 'name'
		});
		const named = page.getByRole('progressbar', { name: 'Upload' });
		await expect.element(named).toBe(items()[0]);
		await expect.element(named).toHaveAccessibleDescription('Upload');
	});

	it('leaves its aria-labelledby on itself when it is given items', async () => {
		const { track, items } = await draw({
			'aria-labelledby': 'name',
			'aria-describedby': 'name',
			items: [{ progress: 50 }]
		});
		expect(track).toHaveAttribute('aria-labelledby', 'name');
		expect(track).toHaveAttribute('aria-describedby', 'name');
		expect(items()[0]).not.toHaveAttribute('aria-labelledby');
	});
});
