// Tests of InputValidation's markup and stylesheet, which @primer/react 38.50.0 has no tests of its
// own for and checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Validated from './Validated.test.svelte';

async function draw(props: Parameters<typeof Validated>[1] = {}) {
	const { container } = await render(Validated, props);
	const root = container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('No InputValidation drawn');
	return root;
}

// What a token computes to here, on an element with any other styles given.
function token(name: string, property: string, also: Record<string, string> = {}) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	for (const [other, value] of Object.entries(also)) probe.style.setProperty(other, value);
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

describe('InputValidation', () => {
	it("draws Text's span, without Text's data-component unless given one", async () => {
		const plain = await draw({ class: 'mine' });
		expect(plain.nodeName).toBe('SPAN');
		expect(plain).toHaveClass('mine', 'InputValidation', 'Text');
		expect(plain).not.toHaveAttribute('data-component');
		const named = await draw({ 'data-component': 'Thing.Validation' });
		expect(named).toHaveAttribute('data-component', 'Thing.Validation');
	});

	it('passes other attributes to its span, and its id to its text', async () => {
		const root = await draw({ id: 'mine', title: 'Why', 'aria-live': 'polite' });
		expect(root).toHaveAttribute('title', 'Why');
		expect(root).toHaveAttribute('aria-live', 'polite');
		expect(root.querySelector('.ValidationText')).toHaveAttribute('id', 'mine');
		expect(root.querySelector('.ValidationText')).toHaveTextContent('Choose a size');
	});

	it('passes its style to its span', async () => {
		const root = await draw({ style: 'outline: 1px solid' });
		expect(root.style.outlineStyle).toBe('solid');
	});

	it('draws no icon and sets no colour without a status', async () => {
		const root = await draw();
		root.parentElement!.style.color = 'rgb(1, 2, 3)';
		expect(root.querySelector('svg')).toBeNull();
		expect(root).not.toHaveAttribute('data-validation-status');
		expect(getComputedStyle(root).color).toBe('rgb(1, 2, 3)');
	});

	for (const [status, icon, colour] of [
		['error', 'octicon-alert-fill', '--fgColor-danger'],
		['success', 'octicon-check-circle-fill', '--fgColor-success']
	] as const) {
		it(`draws a ${status} in its colour, with its icon hidden from screen readers`, async () => {
			const root = await draw({ validationStatus: status });
			expect(root).toHaveAttribute('data-validation-status', status);
			expect(getComputedStyle(root).color).toBe(token(colour, 'color'));
			const svg = root.querySelector('.ValidationIcon > svg')!;
			expect(svg).toHaveClass(icon);
			expect(svg.getAttribute('width')).toBe('12');
			expect(svg.getAttribute('fill')).toBe('currentColor');
			expect(root.querySelector('.ValidationIcon')).toHaveAttribute('aria-hidden', 'true');
		});
	}

	it('sets its text small and semibold, in a row with its icon', async () => {
		const root = await draw({ validationStatus: 'error' });
		root.parentElement!.style.cssText = 'font-size: 40px; font-weight: 100';
		const style = getComputedStyle(root);
		expect(style.display).toBe('flex');
		expect(style.fontSize).toBe(token('--text-body-size-small', 'font-size'));
		expect(style.fontWeight).toBe(token('--base-text-weight-semibold', 'font-weight'));
	});

	it("sets its text on lines 16/12 of its size, as Primer's caption line height", async () => {
		const root = await draw({ validationStatus: 'error' });
		const text = getComputedStyle(root.querySelector('.ValidationText')!);
		expect(text.lineHeight).toBe(`${parseFloat(text.fontSize) * (16 / 12)}px`);
	});

	it("sets its icon's box apart from its text, with Primer's height for it, which is no length", async () => {
		const root = await draw({ validationStatus: 'error' });
		const box = getComputedStyle(root.querySelector('.ValidationIcon')!);
		expect(box.display).toBe('flex');
		expect(box.marginTop).toBe(token('--base-size-2', 'margin-top'));
		expect(box.marginInlineEnd).toBe(token('--base-size-4', 'margin-inline-end'));
		expect(box.getPropertyValue('--inputValidation-iconSize').trim()).toBe('16');
		// Primer sets the box's minimum height to a bare 16, which isn't a length, so the box has
		// none, as in Primer's.
		expect(box.minHeight).toBe('auto');
	});

	it('underlines a link in its text, in its colour', async () => {
		const root = await draw({ validationStatus: 'error', link: true });
		const link = getComputedStyle(root.querySelector('a')!);
		expect(link.color).toBe(token('--fgColor-danger', 'color'));
		expect(link.textDecorationLine).toBe('underline');
	});

	it("underlines a link in its text where the app's links aren't underlined", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = 'a { text-decoration: none; }';
		document.head.append(style);
		const root = await draw({ validationStatus: 'error', link: true });
		expect(getComputedStyle(root.querySelector('a')!).textDecorationLine).toBe('underline');
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { display: block; font-size: 40px; }';
		document.head.append(style);
		const root = await draw({ class: 'mine' });
		expect(getComputedStyle(root).display).toBe('flex');
		expect(getComputedStyle(root).fontSize).toBe(token('--text-body-size-small', 'font-size'));
	});
});
