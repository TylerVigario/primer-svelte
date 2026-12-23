// @primer/react 38.50.0's own tests (packages/react/src/Heading/__tests__/Heading.test.tsx), case
// by case, and tests of the markup and the stylesheet, which Primer checks by screenshot. Primer's
// test of its CSS module's generated class name is a todo there, and isn't ported.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	headings,
	primerMarkup,
	withSortedAttributes
} from '../../testing/HeadingMarkup.js';
import HeadingWords from './HeadingWords.test.svelte';
import type { HeadingLevels, HeadingProps } from './types.js';

async function draw(props: HeadingProps & { text?: string } = {}) {
	const drawn = await render(HeadingWords, props);
	const heading = drawn.container.firstElementChild;
	if (!(heading instanceof HTMLElement)) throw new Error('No Heading drawn');
	return { ...drawn, heading };
}

// The font a value of `font` computes to here, longhand by longhand.
function font(value: string) {
	const probe = document.createElement('span');
	probe.style.setProperty('font', value);
	document.body.append(probe);
	const style = getComputedStyle(probe);
	const longhands = fontOf(style);
	probe.remove();
	return longhands;
}

function fontOf(style: CSSStyleDeclaration) {
	return {
		family: style.fontFamily,
		size: style.fontSize,
		weight: style.fontWeight,
		lineHeight: style.lineHeight,
		style: style.fontStyle
	};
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

function pageStyle(rules: string) {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = rules;
	document.head.append(style);
}

afterEach(() => {
	document.getElementById('page-style')?.remove();
});

describe('Heading', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const headings = document.getElementsByClassName('Heading');
		expect(headings).toHaveLength(1);
		expect(headings[0]).toHaveClass('test-class');
	});

	it('renders data-component attribute', async () => {
		await draw();
		await expect.element(page.getByRole('heading')).toHaveAttribute('data-component', 'Heading');
	});

	it('renders <h2> by default', async () => {
		await draw();
		const heading = page.getByRole('heading').element();
		expect(heading.tagName).toBe('H2');
	});

	it('logs a warning when trying to render invalid "as" prop', async () => {
		const consoleSpy = vi.spyOn(globalThis.console, 'warn').mockImplementation(() => {});

		await draw({ as: 'i' as HeadingLevels });
		expect(consoleSpy).toHaveBeenCalled();

		consoleSpy.mockRestore();
	});
});

describe("Heading, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(headings)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('draws each heading level it is given, at its level, without a warning', async () => {
		for (const level of [1, 2, 3, 4, 5, 6]) {
			const { heading, unmount } = await draw({ as: `h${level}` as HeadingLevels, text: 'Title' });
			expect(heading.tagName).toBe(`H${level}`);
			await expect.element(page.getByRole('heading', { level })).toHaveAccessibleName('Title');
			await unmount();
		}
	});

	it("warns with Primer's words, once, of the element it was first drawn as", async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		try {
			const { rerender } = await draw({ as: 'p' as HeadingLevels, text: 'Title' });
			expect(warn.mock.calls).toEqual([
				['This Heading component should be an instanceof of h1-h6']
			]);
			await rerender({ as: 'h3' });
			await rerender({ as: 'i' as HeadingLevels });
			expect(warn).toHaveBeenCalledTimes(1);
		} finally {
			warn.mockRestore();
		}
	});

	it('follows its level and variant as they change', async () => {
		const { rerender, container } = await draw({ text: 'Title' });
		await rerender({ as: 'h4', variant: 'small' });
		const heading = container.firstElementChild!;
		expect(heading.tagName).toBe('H4');
		expect(heading).toHaveAttribute('data-variant', 'small');
		await rerender({ variant: undefined });
		expect(container.firstElementChild).not.toHaveAttribute('data-variant');
	});

	describe('styles', () => {
		it('sets no margin, and the large title size in the semibold weight', async () => {
			const { heading } = await draw({ text: 'Title' });
			const style = getComputedStyle(heading);
			for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const)
				expect(style[`margin${side}`]).toBe('0px');
			expect(style.fontSize).toBe(token('--text-title-size-large', 'font-size'));
			expect(style.fontWeight).toBe(token('--base-text-weight-semibold', 'font-weight'));
		});

		it("draws each variant in its title font, whatever the heading's level", async () => {
			for (const [variant, as] of [
				['large', 'h6'],
				['medium', 'h1'],
				['small', 'h2']
			] as const) {
				const { heading, unmount } = await draw({ as, variant, text: 'Title' });
				expect(fontOf(getComputedStyle(heading))).toEqual(
					font(`var(--text-title-shorthand-${variant})`)
				);
				await unmount();
			}
		});

		it("is outranked by any rule of the app's own for its element, as Primer's is", async () => {
			pageStyle('h2 { margin: 8px; font-weight: 300; } h3 { font-size: 40px; }');
			const plain = await draw({ text: 'Title' });
			expect(getComputedStyle(plain.heading).marginTop).toBe('8px');
			expect(getComputedStyle(plain.heading).fontWeight).toBe('300');
			await plain.unmount();
			const varied = await draw({ as: 'h3', variant: 'small', text: 'Title' });
			expect(getComputedStyle(varied.heading).fontSize).toBe('40px');
		});
	});
});
