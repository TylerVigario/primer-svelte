// @primer/react 38.50.0's own tests (packages/react/src/Text/Text.test.tsx), case by case, and
// tests of the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TextWords from './TextWords.test.svelte';
import type { TextProps } from './types.js';

async function draw(props: TextProps & { text?: string } = {}) {
	const { container } = await render(TextWords, props);
	const text = container.firstElementChild;
	if (!(text instanceof HTMLElement)) throw new Error('No Text drawn');
	return text;
}

// What a token computes to here, on an element with any other styles given.
function token(
	name: string,
	property: 'font-size' | 'line-height' | 'font-weight',
	also: Record<string, string> = {}
) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	for (const [other, value] of Object.entries(also)) probe.style.setProperty(other, value);
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

// Draws it in a container whose font size, line height, weight and white-space are none of
// Text's own, so a style it fails to set shows instead of being inherited.
async function drawInOddContainer(props: TextProps & { text?: string }) {
	const text = await draw(props);
	text.parentElement!.style.cssText =
		'font-size: 40px; line-height: 3; font-weight: 100; white-space: break-spaces';
	return text;
}

afterEach(() => {
	document.getElementById('page-style')?.remove();
});

describe('Text', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const texts = document.getElementsByClassName('Text');
		expect(texts).toHaveLength(1);
		expect(texts[0]).toHaveClass('test-class');
	});

	it('renders a <span> by default', async () => {
		const text = await draw();
		expect(text.nodeName).toEqual('SPAN');
	});

	it('renders data-component attribute', async () => {
		const text = await draw();
		await expect.element(text).toHaveAttribute('data-component', 'Text');
	});

	it('renders children', async () => {
		await draw({ text: 'Hello World' });
		await expect.element(page.getByText('Hello World')).toBeInTheDocument();
	});

	it('accepts className', async () => {
		const text = await draw({ class: 'test-class', text: 'Hello' });
		await expect.element(text).toHaveClass('test-class');
	});

	it('renders as different element when as prop is provided', async () => {
		const text = await draw({ as: 'p', text: 'Hello' });
		expect(text.nodeName).toEqual('P');
	});

	it('passes through other props', async () => {
		const text = await draw({ 'data-testid': 'text-element', text: 'Hello' });
		await expect.element(text).toHaveAttribute('data-testid', 'text-element');
	});

	it('applies bold font weight with CSS class', async () => {
		const text = await draw({ class: 'BoldText', text: 'Bold text' });
		expect(getComputedStyle(text).fontWeight).toBe('600');
	});

	it('applies normal font weight with CSS class', async () => {
		const text = await draw({ class: 'NormalWeight', text: 'Normal text' });
		expect(getComputedStyle(text).fontWeight).toBe('400');
	});

	it('applies italic font style with CSS class', async () => {
		const text = await draw({ class: 'ItalicText', text: 'Italic text' });
		expect(getComputedStyle(text).fontStyle).toBe('italic');
	});

	it('applies normal font style with CSS class', async () => {
		const text = await draw({ as: 'i', class: 'NormalStyle', text: 'Not italic' });
		expect(getComputedStyle(text).fontStyle).toBe('normal');
	});

	it('applies monospace font family with CSS class', async () => {
		const text = await draw({ class: 'MonoFont', text: 'Monospace text' });
		expect(getComputedStyle(text).fontFamily).toContain('mono');
	});

	it('applies large font size with CSS class', async () => {
		const text = await draw({ class: 'LargeText', text: 'Large text' });
		expect(getComputedStyle(text).fontSize).toBe('32px');
	});

	it('applies extra large font size with CSS class', async () => {
		const text = await draw({ class: 'ExtraLargeText', text: 'Very large text' });
		expect(getComputedStyle(text).fontSize).toBe('96px');
	});

	it('applies different font sizes with CSS classes', async () => {
		for (const fontClass of ['SmallFont', 'MediumFont']) {
			const text = await draw({ class: fontClass, text: 'Text' });
			await expect.element(text).toBeInTheDocument();
			await expect.element(text).toHaveClass(fontClass);
		}
	});

	it('applies different line heights with CSS classes', async () => {
		for (const lineClass of ['CondensedLine', 'DefaultLine']) {
			const text = await draw({ class: lineClass, text: 'Text' });
			await expect.element(text).toBeInTheDocument();
			await expect.element(text).toHaveClass(lineClass);
		}
	});

	it('supports responsive font size with CSS classes', async () => {
		const text = await draw({ class: 'ResponsiveFont', text: 'Responsive text' });
		await expect.element(text).toBeInTheDocument();
		await expect.element(text).toHaveClass('ResponsiveFont');
	});

	it('supports responsive line height with CSS classes', async () => {
		const text = await draw({ class: 'ResponsiveLine', text: 'Responsive text' });
		await expect.element(text).toBeInTheDocument();
		await expect.element(text).toHaveClass('ResponsiveLine');
	});

	it.each(['pre', 'normal', 'nowrap', 'pre-wrap', 'pre-line'] as const)(
		'sets the data-white-space attribute when whiteSpace is %s',
		async (whiteSpace) => {
			const text = await draw({ whiteSpace, text: 'Hello' });
			await expect.element(text).toHaveAttribute('data-white-space', whiteSpace);
		}
	);

	it('does not set the data-white-space attribute when whiteSpace is not provided', async () => {
		const text = await draw({ text: 'Hello' });
		await expect.element(text).not.toHaveAttribute('data-white-space');
	});
});

describe('Text, beyond Primer’s tests', () => {
	it('gives a data-component it is given in place of its own', async () => {
		const text = await draw({ 'data-component': 'RadioGroup.Caption' });
		await expect.element(text).toHaveAttribute('data-component', 'RadioGroup.Caption');
	});

	it('gives no data-component when given one that is undefined', async () => {
		const text = await draw({ 'data-component': undefined });
		await expect.element(text).not.toHaveAttribute('data-component');
	});

	it('sets no size, weight or white-space of its own unless asked', async () => {
		const text = await draw({ text: 'Plain' });
		const parent = getComputedStyle(text.parentElement!);
		const style = getComputedStyle(text);
		expect([style.fontSize, style.lineHeight, style.fontWeight, style.whiteSpace]).toEqual([
			parent.fontSize,
			parent.lineHeight,
			parent.fontWeight,
			parent.whiteSpace
		]);
		for (const name of ['data-size', 'data-weight']) expect(text).not.toHaveAttribute(name);
	});

	it.each(['small', 'medium', 'large'] as const)(
		'is drawn in the body %s font size and line height',
		async (size) => {
			const text = await drawInOddContainer({ size, text: 'Sized' });
			await expect.element(text).toHaveAttribute('data-size', size);
			expect(getComputedStyle(text).fontSize).toBe(token(`--text-body-size-${size}`, 'font-size'));
			expect(getComputedStyle(text).lineHeight).toBe(
				// Its line height is a multiple of its font size.
				token(`--text-body-lineHeight-${size}`, 'line-height', {
					'font-size': `var(--text-body-size-${size})`
				})
			);
		}
	);

	it.each(['light', 'normal', 'medium', 'semibold'] as const)(
		'is drawn in the %s font weight',
		async (weight) => {
			const text = await drawInOddContainer({ weight, text: 'Weighted' });
			await expect.element(text).toHaveAttribute('data-weight', weight);
			expect(getComputedStyle(text).fontWeight).toBe(
				token(`--base-text-weight-${weight}`, 'font-weight')
			);
		}
	);

	it.each(['pre', 'normal', 'nowrap', 'pre-wrap', 'pre-line'] as const)(
		'wraps as white-space: %s',
		async (whiteSpace) => {
			const text = await drawInOddContainer({ whiteSpace, text: 'Spaced' });
			expect(getComputedStyle(text).whiteSpace).toBe(whiteSpace);
		}
	);

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { font-size: 40px; }';
		document.head.append(style);
		const text = await draw({ class: 'mine', size: 'small', text: 'Small' });
		expect(getComputedStyle(text).fontSize).toBe(token('--text-body-size-small', 'font-size'));
	});
});
