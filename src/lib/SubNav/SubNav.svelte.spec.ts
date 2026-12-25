// @primer/react 38.50.0's own tests (packages/react/src/SubNav/SubNav.test.tsx), case by case, and
// tests of the markup and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	subNavs,
	withSortedAttributes,
	type SubNavCase
} from '../../testing/SubNavMarkup.js';
import SubNavCases from './SubNavCases.test.svelte';

const nav = page.getByRole('navigation');
const link = (name: string) => page.getByText(name, { exact: true });
const styleOf = (name: string) => getComputedStyle(link(name).element());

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

// The declarations of the rules under @media (forced-colors: active), with the selector of the rule
// each is in.
function forcedColorsRules() {
	const found: { selector: string; style: CSSStyleDeclaration }[] = [];
	const walk = (rules: CSSRuleList, selector: string) => {
		for (const rule of rules) {
			if (rule instanceof CSSStyleRule) walk(rule.cssRules, rule.selectorText);
			else if (rule instanceof CSSMediaRule && rule.conditionText === '(forced-colors: active)')
				for (const inner of rule.cssRules)
					if ('style' in inner) found.push({ selector, style: (inner as CSSStyleRule).style });
		}
	};
	for (const sheet of document.styleSheets) walk(sheet.cssRules, '');
	return found;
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
	document.documentElement.removeAttribute('dir');
});

describe('SubNav', () => {
	it('renders with the custom className', async () => {
		await render(SubNavCases, { nav: { class: 'test-class' } });
		await expect.element(nav).toHaveClass('SubNav', 'test-class');
	});

	it('renders SubNav.Links with the custom className', async () => {
		await render(SubNavCases, { group: { class: 'test-class' }, links: [[{}, 'Link']] });
		expect(link('Link').element().parentElement).toHaveClass('Links', 'test-class');
	});

	it('renders data-component attributes', async () => {
		await render(SubNavCases, { links: [[{}, 'Link']] });
		await expect.element(nav).toHaveAttribute('data-component', 'SubNav');
		expect(link('Link').element().parentElement).toHaveAttribute('data-component', 'SubNav.Links');
		await expect.element(link('Link')).toHaveAttribute('data-component', 'SubNav.Link');
	});

	it('renders a <nav>', async () => {
		await render(SubNavCases);
		expect(nav.element().nodeName).toEqual('NAV');
	});

	it('adds the SubNav class', async () => {
		await render(SubNavCases);
		await expect.element(nav).toHaveClass('SubNav');
	});

	it('sets aria-label to the "label" prop', async () => {
		await render(SubNavCases, { nav: { label: 'foo' } });
		await expect.element(nav).toHaveAttribute('aria-label', 'foo');
	});

	it('wraps its children in an "SubNav-body" div', async () => {
		await render(SubNavCases, { more: true });
		const parent = page.getByText('More').element().parentElement;
		expect(parent?.tagName).toBe('DIV');
		expect(parent).toHaveClass('SubNav-body');
	});

	it('respects the "actions" prop', async () => {
		await render(SubNavCases, { action: true });
		const action = page.getByRole('button', { name: 'Act' });
		await expect.element(action).toBeInTheDocument();
		expect(action.element().parentElement).toHaveClass('SubNav-actions');
	});

	it('sets aria-current on the selected child', async () => {
		await render(SubNavCases, {
			group: null,
			links: [
				[{ href: '/foo', selected: true }, 'Foo'],
				[{ href: '/bar' }, 'Bar']
			]
		});
		await expect.element(link('Foo')).toHaveAttribute('aria-current', 'true');
		await expect.element(link('Bar')).not.toHaveAttribute('aria-current');
	});
});

describe("SubNav, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(subNavs)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(SubNavCases, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML).replace(/>\s+</g, '><'))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('follows which link is selected, and whether it has actions, as they change', async () => {
		const at = (n: number): SubNavCase => ({
			links: ['One', 'Two'].map((text, i) => [{ href: `#${text}`, selected: i === n }, text])
		});
		const { rerender } = await render(SubNavCases, { ...at(0), action: true });
		await expect.element(link('One')).toHaveAttribute('aria-current', 'true');
		await rerender({ ...at(1), action: false });
		await expect.element(link('One')).toHaveAttribute('aria-current', 'false');
		await expect.element(link('Two')).toHaveAttribute('aria-current', 'true');
		expect(document.querySelector('.SubNav-actions')).toBeNull();
	});

	it("draws a link's type, space and colors from Primer's tokens", async () => {
		await render(SubNavCases, subNavs.story);
		const style = styleOf('Support');
		expect(style.display).toBe('flex');
		expect(style.minHeight).toBe('34px');
		expect(style.padding).toBe('0px 16px');
		expect(style.fontSize).toBe('14px');
		expect(style.fontWeight).toBe('500');
		expect(style.lineHeight).toBe('20px');
		expect(style.textDecorationLine).toBe('none');
		expect(style.color).toBe(token('--fgColor-default', 'color'));
		expect(style.borderTopColor).toBe(token('--borderColor-default', 'color'));
		expect(style.borderBottomWidth).toBe('1px');
	});

	it('draws the selected link in the accent color, hovered or not', async () => {
		await render(SubNavCases, subNavs.story);
		const accent = token('--bgColor-accent-emphasis', 'background-color');
		for (const hovered of [false, true]) {
			if (hovered) {
				await userEvent.hover(link('Home'));
				await expect.poll(() => link('Home').element().matches(':hover')).toBe(true);
				// Hovering a link fades its background.
				await Promise.all(
					link('Home')
						.element()
						.getAnimations()
						.map((fade) => fade.finished)
				);
			}
			expect(styleOf('Home').backgroundColor).toBe(accent);
			expect(styleOf('Home').borderTopColor).toBe(accent);
			expect(styleOf('Home').color).toBe(token('--fgColor-onEmphasis', 'color'));
		}
	});

	it('draws another link on a muted background while it is hovered', async () => {
		await render(SubNavCases, subNavs.story);
		await userEvent.hover(link('Support'));
		await expect
			.poll(() => styleOf('Support').backgroundColor)
			.toBe(token('--bgColor-muted', 'background-color'));
	});

	it('draws its links in one row', async () => {
		await render(SubNavCases, subNavs.story);
		const [home, documentation, support] = ['Home', 'Documentation', 'Support'].map((name) =>
			link(name).element().getBoundingClientRect()
		);
		expect(documentation.top).toBeCloseTo(home.top, 1);
		expect(documentation.left).toBeCloseTo(home.right, 1);
		expect(support.left).toBeCloseTo(documentation.right, 1);
	});

	it('puts its actions at the far end, in the middle', async () => {
		await render(SubNavCases, subNavs.actions);
		const [whole, action] = [nav, page.getByRole('button', { name: 'Act' })].map((drawn) =>
			drawn.element().getBoundingClientRect()
		);
		expect(action.right).toBeCloseTo(whole.right, 1);
		expect(getComputedStyle(document.querySelector('.SubNav-actions')!).alignSelf).toBe('center');
		expect(getComputedStyle(document.querySelector('.SubNav-body')!).marginBottom).toBe('-1px');
	});

	// Primer's are always the left one for the first link, and the right one for the last.
	for (const [dir, start, end] of [
		['ltr', 'Left', 'Right'],
		['rtl', 'Right', 'Left']
	] as const) {
		it(`rounds and closes its links at the ends of the row, in ${dir}`, async () => {
			document.documentElement.dir = dir;
			await render(SubNavCases, subNavs.story);
			const ends = ['Home', 'Documentation', 'Support'].map((name) => {
				const style = styleOf(name);
				return [start, end].map((side) => [
					style[`border${side}Width`],
					style[`borderTop${side}Radius`],
					style[`borderBottom${side}Radius`]
				]);
			});
			const [closed, joined] = [
				['1px', '6px', '6px'],
				['1px', '0px', '0px']
			];
			const open = ['0px', '0px', '0px'];
			expect(ends).toEqual([
				[closed, joined],
				[open, joined],
				[open, closed]
			]);
		});

		it(`puts a space before each part but the first, in ${dir}`, async () => {
			document.documentElement.dir = dir;
			await render(SubNavCases, subNavs.groups);
			const parts = [...document.querySelector('.SubNav-body')!.children].map((part) =>
				getComputedStyle(part)
			);
			expect(parts.map((part) => part[`margin${start}`])).toEqual(['0px', '8px', '8px']);
			expect(parts.map((part) => part[`margin${end}`])).toEqual(['0px', '0px', '0px']);
		});
	}

	// Primer's has no such rule, and draws the selected link as it does the others.
	it("draws the selected link in the system's colors when colors are forced", () => {
		const [rule, ...others] = forcedColorsRules().filter(({ selector }) =>
			selector.includes('[data-selected=')
		);
		expect(others).toEqual([]);
		expect(rule.style.color.toLowerCase()).toBe('highlighttext');
		expect(rule.style.backgroundColor.toLowerCase()).toBe('highlight');
		expect(rule.style.borderTopColor.toLowerCase()).toBe('highlight');
		// Safari has no such property, and drops the declaration.
		const adjust = CSS.supports('forced-color-adjust', 'none') ? 'none' : '';
		expect(rule.style.getPropertyValue('forced-color-adjust')).toBe(adjust);
	});
});
