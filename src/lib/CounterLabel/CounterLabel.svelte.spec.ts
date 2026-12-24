// @primer/react 38.50.0's own tests (packages/react/src/CounterLabel/CounterLabel.test.tsx), case by
// case, and tests of the markup and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	counterLabels,
	primerMarkup,
	withSortedAttributes
} from '../../testing/CounterLabelMarkup.js';
import CounterLabelInButton from './CounterLabelInButton.test.svelte';
import CounterLabelText from './CounterLabelText.test.svelte';
import type { CounterLabelProps } from './types.js';

async function draw(props: CounterLabelProps & { text?: string | number } = {}) {
	const drawn = await render(CounterLabelText, props);
	const [counter, hidden] = drawn.container.children;
	if (!(counter instanceof HTMLElement)) throw new Error('No CounterLabel drawn');
	return { ...drawn, counter, hidden };
}

// What a token computes to here, for one property.
function token(name: string, property: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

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
	document.getElementById('page-style')?.remove();
});

describe('CounterLabel', () => {
	it('renders with the custom className', async () => {
		const { counter } = await draw({ class: 'test-class' });
		expect(counter).toHaveClass('CounterLabel', 'test-class');
	});

	it('renders a <span>', async () => {
		const { counter } = await draw({ text: '1234' });
		expect(counter.nodeName).toEqual('SPAN');
	});

	it('renders data-component attribute', async () => {
		await draw({ text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-component', 'CounterLabel');
	});

	it('renders the counter correctly', async () => {
		await draw({ text: '12K' });
		await expect.element(page.getByText('12K', { exact: true })).toHaveTextContent('12K');
	});

	it('renders the visually visible span with "aria-hidden=true"', async () => {
		await draw({ text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('aria-hidden', 'true');
	});

	it('respects the primary "variant" prop', async () => {
		await draw({ variant: 'primary', text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-variant', 'primary');
	});

	it('respects the secondary "variant" prop', async () => {
		await draw({ variant: 'secondary', text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-variant', 'secondary');
	});

	it('respects the primary "scheme" prop', async () => {
		await draw({ scheme: 'primary', text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-variant', 'primary');
	});

	it('renders with secondary variant when no "scheme" or "variant" prop is provided', async () => {
		await draw({ text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-variant', 'secondary');
	});

	it('prefer variant over "scheme" prop', async () => {
		await draw({ scheme: 'secondary', variant: 'primary', text: '1234' });
		await expect
			.element(page.getByText('1234', { exact: true }))
			.toHaveAttribute('data-variant', 'primary');
	});

	it('should render visually hidden span correctly for screen readers', async () => {
		const { hidden } = await draw({ text: '1234' });
		// Second span renders as visually hidden for screen readers and the content is &nbsp;(counter).
		// Non-breaking space is used because browsers tend to strip a standard space.
		expect(hidden.textContent).toEqual('\u00a0(1234)');
	});
});

describe("CounterLabel, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(counterLabels)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('follows its count and variant as they change, in both copies', async () => {
		const { counter, hidden, rerender } = await draw({ text: 1 });
		await rerender({ text: 2, variant: 'primary' });
		expect(counter.textContent).toBe('2');
		expect(hidden.textContent).toBe('\u00a0(2)');
		expect(counter).toHaveAttribute('data-variant', 'primary');
		await rerender({ variant: undefined });
		expect(counter).toHaveAttribute('data-variant', 'secondary');
	});

	it("draws its type, border and shape from Primer's tokens", async () => {
		const { counter } = await draw({ text: '12' });
		const style = getComputedStyle(counter);
		expect(style.display).toBe('inline-block');
		expect(style.padding).toBe('2px 6px');
		expect(style.fontSize).toBe('12px');
		expect(style.fontWeight).toBe('600');
		expect(style.lineHeight).toBe('12px');
		expect(style.borderTopStyle).toBe('solid');
		expect(style.borderTopWidth).toBe('1px');
		expect(style.borderTopColor).toBe(token('--counter-borderColor', 'border-top-color'));
		expect(style.borderTopLeftRadius).toBe('20px');
	});

	it.each([
		['primary', '--fgColor-onEmphasis', '--bgColor-neutral-emphasis'],
		['secondary', '--fgColor-default', '--bgColor-neutral-muted']
	] as const)('is %s: text in %s, on %s', async (variant, color, background) => {
		const { counter } = await draw({ variant, text: '12' });
		const style = getComputedStyle(counter);
		expect(style.color).toBe(token(color, 'color'));
		expect(style.backgroundColor).toBe(token(background, 'background-color'));
	});

	it('is neither seen nor read while it holds nothing, and is both once it holds a count', async () => {
		const { counter, hidden, rerender } = await draw({ text: '' });
		expect(getComputedStyle(counter).display).toBe('none');
		expect(getComputedStyle(hidden).display).toBe('none');
		await rerender({ text: '3' });
		expect(getComputedStyle(counter).display).toBe('inline-block');
		expect(getComputedStyle(hidden).display).toBe('block');
		await rerender({ text: '' });
		expect(getComputedStyle(counter).display).toBe('none');
		expect(getComputedStyle(hidden).display).toBe('none');
	});

	it('is neither seen nor read when it is given nothing to hold', async () => {
		const { counter, hidden } = await draw();
		expect(getComputedStyle(counter).display).toBe('none');
		expect(getComputedStyle(hidden).display).toBe('none');
	});

	it('names what it is in by its count, and adds nothing to the name when it holds none', async () => {
		const { rerender } = await render(CounterLabelInButton, { text: '12' });
		await expect.element(page.getByRole('button')).toHaveAccessibleName(/^Issues\s+\(12\)$/);
		await rerender({ text: undefined });
		await expect.element(page.getByRole('button')).toHaveAccessibleName('Issues');
	});
});
