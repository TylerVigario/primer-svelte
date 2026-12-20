// @primer/react 38.50.0's own tests (packages/react/src/Stack/__tests__/Stack.test.tsx), case by
// case, and tests of the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Stacked from './Stacked.test.svelte';
import type { StackItemProps, StackProps } from './types.js';

type Drawn = StackProps & { items?: (StackItemProps & { text?: string })[]; child?: boolean };

async function draw(props: Drawn = {}) {
	const { container } = await render(Stacked, props);
	const stack = container.firstElementChild;
	if (!(stack instanceof HTMLElement)) throw new Error('No Stack drawn');
	return stack;
}

// What a size token computes to here.
function token(name: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('div');
	probe.style.setProperty('padding-top', `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).paddingTop;
	probe.remove();
	return value;
}

// What a keyword computes to here, in a flex container. Chromium reports flex-start as
// flow-start, for one.
function keyword(property: string, value: string) {
	const probe = document.createElement('div');
	probe.style.display = 'flex';
	probe.style.setProperty(property, value);
	expect(probe.style.getPropertyValue(property)).toBe(value);
	document.body.append(probe);
	const computed = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return computed;
}

afterEach(async () => {
	document.getElementById('page-style')?.remove();
	await page.viewport(1280, 720);
});

describe('Stack', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const stacks = document.getElementsByClassName('Stack');
		expect(stacks).toHaveLength(1);
		expect(stacks[0]).toHaveClass('test-class');
	});

	it('renders data-component attribute', async () => {
		const stack = await draw();
		await expect.element(stack).toHaveAttribute('data-component', 'Stack');
	});

	it('should support rendering content through `children`', async () => {
		await draw({ child: true });
		await expect.element(page.getByTestId('children')).toBeInTheDocument();
	});

	it('should render a custom component with the `as` prop', async () => {
		const stack = await draw({ as: 'section' });
		expect(stack.nodeName).toBe('SECTION');
	});

	it('should forward extra props to the underlying element', async () => {
		await draw({ 'data-testid': 'extra-props', id: 'test-id' });
		await expect.element(page.getByTestId('extra-props')).toHaveAttribute('id', 'test-id');
	});

	describe('align', () => {
		it('should set the default `align` to `stretch`', async () => {
			const stack = await draw();
			await expect.element(stack).toHaveAttribute('data-align', 'stretch');
		});

		it('should support specifying the stack alignment with the `align` prop', async () => {
			for (const align of ['baseline', 'center', 'end', 'start', 'stretch'] as const) {
				const stack = await draw({ align });
				await expect.element(stack).toHaveAttribute('data-align', align);
			}
		});

		it('should support responsive `align` values', async () => {
			const stack = await draw({ align: { narrow: 'start', regular: 'center', wide: 'end' } });
			await expect.element(stack).toHaveAttribute('data-align-narrow', 'start');
			await expect.element(stack).toHaveAttribute('data-align-regular', 'center');
			await expect.element(stack).toHaveAttribute('data-align-wide', 'end');
		});
	});

	describe('direction', () => {
		it('should set the default direction to `vertical`', async () => {
			const stack = await draw();
			await expect.element(stack).toHaveAttribute('data-direction', 'vertical');
		});

		it('should support changing the stack direction with the `direction` prop', async () => {
			for (const direction of ['vertical', 'horizontal'] as const) {
				const stack = await draw({ direction });
				await expect.element(stack).toHaveAttribute('data-direction', direction);
			}
		});

		it('should support responsive `direction` values', async () => {
			const stack = await draw({ direction: { narrow: 'vertical', regular: 'horizontal' } });
			await expect.element(stack).toHaveAttribute('data-direction-narrow', 'vertical');
			await expect.element(stack).toHaveAttribute('data-direction-regular', 'horizontal');
		});
	});

	describe('gap', () => {
		it('should support specifying the stack gap with the `gap` prop', async () => {
			for (const gap of ['tight', 'condensed', 'cozy', 'normal', 'spacious'] as const) {
				const stack = await draw({ gap });
				await expect.element(stack).toHaveAttribute('data-gap', gap);
			}
		});

		it('should support responsive `gap` values', async () => {
			const stack = await draw({
				gap: { narrow: 'condensed', regular: 'normal', wide: 'spacious' }
			});
			await expect.element(stack).toHaveAttribute('data-gap-narrow', 'condensed');
			await expect.element(stack).toHaveAttribute('data-gap-regular', 'normal');
			await expect.element(stack).toHaveAttribute('data-gap-wide', 'spacious');
		});
	});

	describe('justify', () => {
		it('should set the default justify to `start`', async () => {
			const stack = await draw();
			await expect.element(stack).toHaveAttribute('data-justify', 'start');
		});

		it('should support justifying content within the stack with `justify`', async () => {
			for (const justify of ['center', 'start', 'end', 'space-evenly', 'space-between'] as const) {
				const stack = await draw({ justify });
				await expect.element(stack).toHaveAttribute('data-justify', justify);
			}
		});

		it('should support responsive `justify` values', async () => {
			const stack = await draw({ justify: { narrow: 'start', regular: 'center', wide: 'end' } });
			await expect.element(stack).toHaveAttribute('data-justify-narrow', 'start');
			await expect.element(stack).toHaveAttribute('data-justify-regular', 'center');
			await expect.element(stack).toHaveAttribute('data-justify-wide', 'end');
		});
	});

	describe('padding', () => {
		it('should set the default padding to `none`', async () => {
			const stack = await draw();
			await expect.element(stack).toHaveAttribute('data-padding', 'none');
		});

		it('should support specifying the stack padding with the `padding` prop', async () => {
			for (const padding of ['tight', 'condensed', 'cozy', 'normal', 'spacious'] as const) {
				const stack = await draw({ padding });
				await expect.element(stack).toHaveAttribute('data-padding', padding);
			}
		});

		it('should support responsive `padding` values', async () => {
			const stack = await draw({
				padding: { narrow: 'none', regular: 'condensed', wide: 'spacious' }
			});
			await expect.element(stack).toHaveAttribute('data-padding-narrow', 'none');
			await expect.element(stack).toHaveAttribute('data-padding-regular', 'condensed');
			await expect.element(stack).toHaveAttribute('data-padding-wide', 'spacious');
		});

		it('should render both padding and paddingBlock/paddingInline attributes when combined', async () => {
			const stack = await draw({
				padding: 'normal',
				paddingBlock: 'condensed',
				paddingInline: 'spacious'
			});
			await expect.element(stack).toHaveAttribute('data-padding', 'normal');
			await expect.element(stack).toHaveAttribute('data-padding-block', 'condensed');
			await expect.element(stack).toHaveAttribute('data-padding-inline', 'spacious');
		});
	});

	describe('paddingBlock', () => {
		it('should support specifying the block padding with the `paddingBlock` prop', async () => {
			for (const paddingBlock of ['tight', 'condensed', 'cozy', 'normal', 'spacious'] as const) {
				const stack = await draw({ paddingBlock });
				await expect.element(stack).toHaveAttribute('data-padding-block', paddingBlock);
			}
		});

		it('should support responsive `paddingBlock` values', async () => {
			const stack = await draw({
				paddingBlock: { narrow: 'none', regular: 'condensed', wide: 'spacious' }
			});
			await expect.element(stack).toHaveAttribute('data-padding-block-narrow', 'none');
			await expect.element(stack).toHaveAttribute('data-padding-block-regular', 'condensed');
			await expect.element(stack).toHaveAttribute('data-padding-block-wide', 'spacious');
		});
	});

	describe('paddingInline', () => {
		it('should support specifying the inline padding with the `paddingInline` prop', async () => {
			for (const paddingInline of ['tight', 'condensed', 'cozy', 'normal', 'spacious'] as const) {
				const stack = await draw({ paddingInline });
				await expect.element(stack).toHaveAttribute('data-padding-inline', paddingInline);
			}
		});

		it('should support responsive `paddingInline` values', async () => {
			const stack = await draw({
				paddingInline: { narrow: 'tight', regular: 'normal', wide: 'spacious' }
			});
			await expect.element(stack).toHaveAttribute('data-padding-inline-narrow', 'tight');
			await expect.element(stack).toHaveAttribute('data-padding-inline-regular', 'normal');
			await expect.element(stack).toHaveAttribute('data-padding-inline-wide', 'spacious');
		});
	});

	describe('wrap', () => {
		it('should set the default wrap to `nowrap`', async () => {
			const stack = await draw();
			await expect.element(stack).toHaveAttribute('data-wrap', 'nowrap');
		});

		it('should support wrapping the content in the container with `wrap`', async () => {
			for (const wrap of ['wrap', 'nowrap', 'balance'] as const) {
				const stack = await draw({ wrap });
				await expect.element(stack).toHaveAttribute('data-wrap', wrap);
			}
		});

		it('should support responsive `wrap` values', async () => {
			const stack = await draw({ wrap: { narrow: 'wrap', regular: 'balance', wide: 'balance' } });
			await expect.element(stack).toHaveAttribute('data-wrap-narrow', 'wrap');
			await expect.element(stack).toHaveAttribute('data-wrap-regular', 'balance');
			await expect.element(stack).toHaveAttribute('data-wrap-wide', 'balance');
		});
	});
});

// The stylesheet, value by value, at a width in each of Primer's viewport ranges, each at the
// edge of its range: narrow below 48rem (768px), regular from 48rem and wide from 87.5rem (1400px).
const widths = { narrow: 767, regular: 768, wide: 1400 } as const;
type Range = keyof typeof widths;

// What each value of each prop computes to, as [property read, value given, value expected].
function cases(): Record<string, [string, string, string][]> {
	const length = (name: string) => token(name);
	const scale = (property: string, of: (value: string) => string) =>
		(['none', 'tight', 'condensed', 'cozy', 'normal', 'spacious'] as const).map(
			(value) => [property, value, of(value)] as [string, string, string]
		);
	const gap = (value: string) =>
		({
			none: '0px',
			tight: length('--base-size-4'),
			condensed: length('--stack-gap-condensed'),
			cozy: length('--base-size-12'),
			normal: length('--stack-gap-normal'),
			spacious: length('--stack-gap-spacious')
		})[value]!;
	const padding = (value: string) =>
		({
			none: '0px',
			tight: length('--base-size-4'),
			condensed: length('--stack-padding-condensed'),
			cozy: length('--base-size-12'),
			normal: length('--stack-padding-normal'),
			spacious: length('--stack-padding-spacious')
		})[value]!;
	const balance = CSS.supports('flex-wrap', 'balance') ? 'balance' : 'wrap';
	return {
		gap: scale('row-gap', gap),
		direction: [
			['flex-direction', 'horizontal', 'row'],
			['flex-direction', 'vertical', 'column']
		],
		align: [
			['align-items', 'stretch', keyword('align-items', 'stretch')],
			['align-items', 'start', keyword('align-items', 'flex-start')],
			['align-items', 'center', keyword('align-items', 'center')],
			['align-items', 'end', keyword('align-items', 'flex-end')],
			['align-items', 'baseline', keyword('align-items', 'baseline')]
		],
		justify: [
			['justify-content', 'start', keyword('justify-content', 'flex-start')],
			['justify-content', 'center', keyword('justify-content', 'center')],
			['justify-content', 'end', keyword('justify-content', 'flex-end')],
			['justify-content', 'space-between', keyword('justify-content', 'space-between')],
			['justify-content', 'space-evenly', keyword('justify-content', 'space-evenly')]
		],
		wrap: [
			['flex-wrap', 'wrap', 'wrap'],
			['flex-wrap', 'nowrap', 'nowrap'],
			['flex-wrap', 'balance', balance]
		],
		padding: [...scale('padding-top', padding), ...scale('padding-left', padding)],
		paddingBlock: scale('padding-top', padding),
		paddingInline: scale('padding-left', padding)
	};
}

describe('Stack, beyond Primer’s tests', () => {
	it('keeps its data-component when given another', async () => {
		const stack = await draw({ 'data-component': 'Other' });
		await expect.element(stack).toHaveAttribute('data-component', 'Stack');
	});

	it('is a flex column of what it holds, a gap apart, with no padding, by default', async () => {
		const stack = await draw();
		const style = getComputedStyle(stack);
		expect([style.display, style.flexDirection, style.flexWrap]).toEqual([
			'flex',
			'column',
			'nowrap'
		]);
		expect([style.alignItems, style.alignContent, style.justifyContent]).toEqual([
			keyword('align-items', 'stretch'),
			keyword('align-content', 'flex-start'),
			keyword('justify-content', 'flex-start')
		]);
		expect(style.rowGap).toBe(token('--stack-gap-normal'));
		expect([style.paddingTop, style.paddingLeft]).toEqual(['0px', '0px']);
	});

	it('takes its gap from --stack-gap when given no gap, and not when given one', async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { --stack-gap: 3px; }';
		document.head.append(style);
		const ungapped = await draw({ class: 'mine' });
		expect(ungapped).not.toHaveAttribute('data-gap');
		expect(getComputedStyle(ungapped).rowGap).toBe('3px');
		const gapped = await draw({ class: 'mine', gap: 'normal' });
		expect(getComputedStyle(gapped).rowGap).toBe(token('--stack-gap-normal'));
	});

	it('takes paddingBlock and paddingInline over the axes of padding', async () => {
		const stack = await draw({
			padding: 'normal',
			paddingBlock: 'condensed',
			paddingInline: 'spacious'
		});
		const style = getComputedStyle(stack);
		expect([style.paddingTop, style.paddingBottom]).toEqual([
			token('--stack-padding-condensed'),
			token('--stack-padding-condensed')
		]);
		expect([style.paddingLeft, style.paddingRight]).toEqual([
			token('--stack-padding-spacious'),
			token('--stack-padding-spacious')
		]);
	});

	describe.each([
		'gap',
		'direction',
		'align',
		'justify',
		'wrap',
		'padding',
		'paddingBlock',
		'paddingInline'
	] as const)('%s', (prop) => {
		it('draws each value it is given', async () => {
			for (const [property, value, expected] of cases()[prop]) {
				const stack = await draw({ [prop]: value });
				expect([value, getComputedStyle(stack).getPropertyValue(property)]).toEqual([
					value,
					expected
				]);
			}
		});

		it.each(Object.keys(widths) as Range[])(
			'draws each value given for a %s viewport, at that width, over the narrower ranges',
			async (range) => {
				await page.viewport(widths[range], 720);
				const all = cases()[prop];
				for (const [i, [property, value, expected]] of all.entries()) {
					// Primer has no rule for stretch, tested on its own below.
					if (prop === 'align' && value === 'stretch' && range !== 'narrow') continue;
					// The narrower ranges are given another value, which this one has to override.
					const other = all[(i + 1) % all.length][1];
					const given = {
						narrow: other,
						...(range === 'wide' ? { regular: other } : {}),
						[range]: value
					};
					const stack = await draw({ [prop]: given });
					expect([value, getComputedStyle(stack).getPropertyValue(property)]).toEqual([
						value,
						expected
					]);
				}
			}
		);
	});

	it('keeps a narrower range’s alignment where a wider one is given stretch, as Primer does', async () => {
		// Primer's stylesheet has a rule for each alignment but stretch, its default.
		for (const range of ['regular', 'wide'] as const) {
			await page.viewport(widths[range], 720);
			const stack = await draw({ align: { narrow: 'start', [range]: 'stretch' } });
			expect([range, getComputedStyle(stack).alignItems]).toEqual([
				range,
				keyword('align-items', 'flex-start')
			]);
		}
	});

	it('changes with the viewport, each range taking its own value', async () => {
		const stack = await draw({
			direction: { narrow: 'vertical', regular: 'horizontal', wide: 'vertical' }
		});
		const seen = [];
		for (const width of [767, 768, 1399, 1400]) {
			await page.viewport(width, 720);
			seen.push(getComputedStyle(stack).flexDirection);
		}
		expect(seen).toEqual(['column', 'row', 'row', 'column']);
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { flex-direction: row; }';
		document.head.append(style);
		const stack = await draw({ class: 'mine' });
		expect(getComputedStyle(stack).flexDirection).toBe('column');
	});
});
