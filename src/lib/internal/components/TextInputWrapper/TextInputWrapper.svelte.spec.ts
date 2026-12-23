// Tests of the markup and stylesheet of TextInputWrapper and TextInputBaseWrapper, with what Primer
// React 38.50.0 draws and its built stylesheet computes to in Chromium, but for the small variant's
// font size, where the port departs from it. Primer has no tests of its own for them.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	withSortedAttributes,
	wrappers
} from '../../../../testing/TextInputWrapperMarkup.js';
import Wrapped from './Wrapped.test.svelte';

type WrappedProps = Parameters<typeof Wrapped>[1];

async function draw(props: WrappedProps) {
	const drawn = await render(Wrapped, props);
	const wrapper = drawn.container.firstElementChild;
	if (!(wrapper instanceof HTMLElement)) throw new Error('No wrapper drawn');
	const parts = [...wrapper.children].map((part) => getComputedStyle(part));
	return { ...drawn, wrapper, box: getComputedStyle(wrapper), parts };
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
});

describe('TextInputWrapper and TextInputBaseWrapper', () => {
	for (const [shape, props] of Object.entries(wrappers)) {
		it(`draw Primer's markup: ${shape}`, async () => {
			const { container } = await render(Wrapped, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('pads the side a visual is on, and spaces each part from the next', async () => {
		const eight = token('--base-size-8', 'padding-left');
		const leading = await draw({ hasLeadingVisual: true, inner: ['Q', 'input'] });
		expect([leading.box.paddingLeft, leading.box.paddingRight]).toEqual([eight, '0px']);
		expect([leading.parts[1].paddingLeft, leading.parts[1].paddingRight]).toEqual(['0px', eight]);
		expect(leading.parts[0].marginRight).toBe(eight);
		expect(leading.parts[0].color).toBe(token('--fgColor-muted', 'color'));
		expect(leading.parts[0].alignSelf).toBe('center');
		expect(leading.parts[0].flexShrink).toBe('0');

		const trailing = await draw({ hasTrailingVisual: true, inner: ['input', 'Q'] });
		expect([trailing.box.paddingLeft, trailing.box.paddingRight]).toEqual(['0px', eight]);
		expect([trailing.parts[0].paddingLeft, trailing.parts[0].paddingRight]).toEqual([eight, '0px']);
		expect(trailing.parts[0].marginRight).toBe(eight);

		const both = await draw({
			size: 'large',
			hasLeadingVisual: true,
			hasTrailingVisual: true,
			inner: ['Q', 'input', 'R']
		});
		const twelve = token('--base-size-12', 'padding-left');
		expect([both.box.paddingLeft, both.box.paddingRight]).toEqual([twelve, twelve]);
		expect([both.parts[1].paddingLeft, both.parts[1].paddingRight]).toEqual(['0px', '0px']);
	});

	it('rings itself while focused, as told, when it has a trailing action', async () => {
		const { box } = await draw({
			hasTrailingAction: true,
			isInputFocused: true,
			inner: ['input', 'Q']
		});
		expect(box.borderTopColor).toBe(token('--borderColor-accent-emphasis', 'border-top-color'));
		expect(box.outlineStyle).toBe('solid');
		expect(box.outlineWidth).toBe(
			token('--borderWidth-thick', 'outline-width', { 'outline-style': 'solid' })
		);
		expect(box.outlineOffset).toBe('-1px');
	});

	it('takes the contrast background, and the monospace font', async () => {
		expect((await draw({ contrast: true })).box.backgroundColor).toBe(
			token('--bgColor-inset', 'background-color')
		);
		expect((await draw({ monospace: true })).box.fontFamily).toBe(
			token('--fontStack-monospace', 'font-family')
		);
	});

	// Primer writes the small variant's font-size as (--text-body-size-small), which the browser
	// drops, so Primer's keeps the medium size.
	it('sets the deprecated small variant in the small body size', async () => {
		const small = (await draw({ variant: 'small' })).box.fontSize;
		expect(small).toBe(token('--text-body-size-small', 'font-size'));
		expect(small).not.toBe((await draw({})).box.fontSize);
	});

	it('pads a textarea in it', async () => {
		const { parts } = await draw({ base: true, block: true, inner: ['textarea'] });
		const twelve = token('--base-size-12', 'padding-top');
		expect([parts[0].paddingTop, parts[0].paddingLeft]).toEqual([twelve, twelve]);
	});

	it('takes its widths, in pixels when given numbers, with its style after them', async () => {
		const sized = await draw({ width: 300, minWidth: '10em', maxWidth: 400 });
		expect([sized.box.width, sized.box.maxWidth]).toEqual(['300px', '400px']);
		expect(sized.box.minWidth).toBe(`${10 * parseFloat(sized.box.fontSize)}px`);

		const styled = await draw({ width: 300, style: 'width: 200px; color: red' });
		expect(styled.box.width).toBe('200px');
		expect(styled.box.color).toBe('rgb(255, 0, 0)');
	});
});
