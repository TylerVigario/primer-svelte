// @primer/react 38.50.0's own tests (packages/react/src/Label/Label.test.tsx), case by case, and
// tests of the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import LabelText from './LabelText.test.svelte';
import type { LabelColorOptions, LabelProps } from './types.js';

async function draw(props: LabelProps & { text?: string } = {}) {
	const { container } = await render(LabelText, { text: 'Default', ...props });
	const label = container.querySelector('[data-component="Label"]');
	if (!(label instanceof HTMLElement)) throw new Error('No Label drawn');
	return label;
}

// What a colour token computes to here, read from an element that uses it.
function token(name: string, property: 'color' | 'background-color' = 'color') {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('div');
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

describe('Label', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const labels = document.getElementsByClassName('Label');
		expect(labels).toHaveLength(1);
		expect(labels[0]).toHaveClass('test-class');
	});

	it('renders data-component="Label" on the root element', async () => {
		await draw();
		await expect
			.element(page.getByText('Default', { exact: true }))
			.toHaveAttribute('data-component', 'Label');
	});

	it('renders text node child', async () => {
		await draw();
		expect(page.getByText('Default', { exact: true }).element().textContent).toEqual('Default');
	});

	it('default size is rendered as "small"', async () => {
		await draw();
		await expect
			.element(page.getByText('Default', { exact: true }))
			.toHaveAttribute('data-size', 'small');
	});

	it('default variant is rendered as "default"', async () => {
		await draw();
		await expect
			.element(page.getByText('Default', { exact: true }))
			.toHaveAttribute('data-variant', 'default');
	});

	describe('as="button"', () => {
		it('renders a native button element', async () => {
			await draw({ as: 'button', text: 'Clickable' });
			await expect.element(page.getByRole('button', { name: 'Clickable' })).toBeInTheDocument();
		});

		it('defaults to type="button" so it does not submit an enclosing form', async () => {
			await draw({ as: 'button', text: 'Clickable' });
			await expect
				.element(page.getByRole('button', { name: 'Clickable' }))
				.toHaveAttribute('type', 'button');
		});

		it('allows the type attribute to be overridden', async () => {
			await draw({ as: 'button', type: 'submit', text: 'Submit' });
			await expect
				.element(page.getByRole('button', { name: 'Submit' }))
				.toHaveAttribute('type', 'submit');
		});

		it('calls onClick when clicked', async () => {
			const onclick = vi.fn();
			await draw({ as: 'button', onclick, text: 'Clickable' });
			await userEvent.click(page.getByRole('button', { name: 'Clickable' }).element());
			expect(onclick).toHaveBeenCalledTimes(1);
		});

		it('supports the disabled attribute', async () => {
			await draw({ as: 'button', disabled: true, text: 'Clickable' });
			await expect.element(page.getByRole('button', { name: 'Clickable' })).toBeDisabled();
		});

		it('supports the aria-disabled attribute', async () => {
			await draw({ as: 'button', 'aria-disabled': 'true', text: 'Clickable' });
			await expect
				.element(page.getByRole('button', { name: 'Clickable' }))
				.toHaveAttribute('aria-disabled', 'true');
		});
	});

	it('draws a span with no type, unless told otherwise', async () => {
		const label = await draw();
		expect(label.tagName).toBe('SPAN');
		expect(label).not.toHaveAttribute('type');
	});

	it("draws its type, border and shape from Primer's tokens", async () => {
		const style = getComputedStyle(await draw());
		expect(style.display).toBe('inline-flex');
		expect(style.alignItems).toBe('center');
		expect(style.whiteSpace).toBe('nowrap');
		expect(style.fontSize).toBe('12px');
		expect(style.fontWeight).toBe('500');
		expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
		expect(style.borderTopStyle).toBe('solid');
		expect(style.borderTopWidth).toBe('1px');
		expect(style.borderTopLeftRadius).toBe('9999px');
	});

	it.each([
		['small', '20px', '6px'],
		['large', '24px', '8px']
	] as const)('is %s: %s high, with %s each side', async (size, height, padding) => {
		const style = getComputedStyle(await draw({ size }));
		expect(style.height).toBe(height);
		expect(style.paddingLeft).toBe(padding);
		expect(style.paddingRight).toBe(padding);
		expect(style.paddingTop).toBe('0px');
	});

	it.each([
		['default', '--fgColor-default', '--borderColor-default'],
		['primary', '--fgColor-default', '--fgColor-default'],
		['secondary', '--fgColor-muted', '--borderColor-muted'],
		['accent', '--fgColor-accent', '--bgColor-accent-emphasis'],
		['success', '--fgColor-success', '--bgColor-success-emphasis'],
		['attention', '--fgColor-attention', '--bgColor-attention-emphasis'],
		['severe', '--fgColor-severe', '--bgColor-severe-emphasis'],
		['danger', '--fgColor-danger', '--borderColor-danger-emphasis'],
		['done', '--fgColor-done', '--bgColor-done-emphasis'],
		['sponsors', '--fgColor-sponsors', '--bgColor-sponsors-emphasis']
	] as const satisfies readonly (readonly [LabelColorOptions, string, string])[])(
		'is %s: text in %s, border in %s',
		async (variant, color, border) => {
			const style = getComputedStyle(await draw({ variant }));
			expect(style.color).toBe(token(color));
			expect(style.borderTopColor).toBe(token(border));
		}
	);

	it('gives way to any class the page styles it with', async () => {
		const sheet = Object.assign(document.createElement('style'), {
			id: 'page-style',
			textContent: '.mine { color: rgb(0, 128, 0); border-color: rgb(0, 128, 0); }'
		});
		document.head.append(sheet);
		const style = getComputedStyle(await draw({ class: 'mine', variant: 'accent' }));
		expect(style.color).toBe('rgb(0, 128, 0)');
		expect(style.borderTopColor).toBe('rgb(0, 128, 0)');
	});

	describe('drawn as a button', () => {
		it("takes the page's font and a pointer, with none of the browser's button look", async () => {
			const label = await draw({ as: 'button' });
			const style = getComputedStyle(label);
			expect(style.appearance).toBe('none');
			expect(style.cursor).toBe('pointer');
			expect(style.fontFamily).toBe(getComputedStyle(label.parentElement as Element).fontFamily);
		});

		it('is shaded while the pointer is over it', async () => {
			const label = await draw({ as: 'button' });
			await userEvent.hover(label);
			expect(getComputedStyle(label).backgroundColor).toBe(
				token('--button-invisible-bgColor-hover', 'background-color')
			);
			await userEvent.unhover(label);
			expect(getComputedStyle(label).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		});

		it('draws a focus ring when the Tab key reaches it', async () => {
			const label = await draw({ as: 'button' });
			await userEvent.keyboard('{Tab}');
			expect(label).toHaveFocus();
			const style = getComputedStyle(label);
			expect(style.outlineStyle).toBe('solid');
			expect(style.outlineWidth).toBe('2px');
			expect(style.outlineColor).toBe(token('--focus-outlineColor'));
			expect(style.outlineOffset).toBe('-2px');
			expect(style.boxShadow).toBe('none');
		});

		// As in Primer, a colour's own text colour comes later in the stylesheet than the grey, at the
		// same specificity, so only the default and primary labels are greyed out.
		it.each([
			['default', { disabled: true }],
			['default', { 'aria-disabled': 'true' as const }],
			['primary', { disabled: true }],
			['primary', { 'aria-disabled': 'true' as const }]
		] as const)(
			'is greyed out and not shaded under the pointer when %s and %o',
			async (variant, props) => {
				const label = await draw({ as: 'button', variant, ...props });
				await userEvent.hover(label);
				const style = getComputedStyle(label);
				expect(style.color).toBe(token('--button-invisible-fgColor-disabled'));
				expect(style.cursor).toBe('not-allowed');
				expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
			}
		);
	});
});
