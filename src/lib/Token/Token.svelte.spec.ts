// @primer/react 38.50.0's own tests (packages/react/src/Token/__tests__/Token.test.tsx), case by case
// but for IssueLabelToken's, with those of its pull request 9148, and tests of the markup and the
// stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createAttachmentKey } from 'svelte/attachments';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { Ref } from '../../testing/AnyComponent.js';
import {
	asDrawn,
	asPorted,
	tokens,
	withSortedAttributes,
	type primerMarkup
} from '../../testing/TokenMarkup.js';
import TokenCases from './TokenCases.test.svelte';

// Draws a Token with the props given, and gives its outer element.
async function draw(token: Record<string, unknown> = {}, more: Record<string, unknown> = {}) {
	const { container, rerender } = await render(TokenCases, {
		token: { text: 'token', ...token },
		...more
	});
	return {
		root: container.querySelector<HTMLElement>('.Token')!,
		rerender: (next: Record<string, unknown>) =>
			rerender({ token: { text: 'token', ...next }, ...more })
	};
}

const part = (root: HTMLElement, name: string) => root.querySelector<HTMLElement>(`.${name}`)!;
const box = (element: HTMLElement) => element.getBoundingClientRect();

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

// The rules under @media (forced-colors: active) that name the class, which Svelte leaves at the top
// of a stylesheet.
function forcedColorsRules(name: string) {
	return [...document.styleSheets]
		.flatMap((sheet) => [...sheet.cssRules])
		.filter(
			(rule): rule is CSSMediaRule =>
				rule instanceof CSSMediaRule && rule.conditionText === '(forced-colors: active)'
		)
		.flatMap((rule) => [...rule.cssRules] as CSSStyleRule[])
		.filter((rule) => rule.selectorText.startsWith(`.${name}`));
}

// As BaseStyles sets it on the page.
const borderBox = document.createElement('style');
borderBox.textContent = '* { box-sizing: border-box; }';

beforeEach(() => {
	document.head.append(borderBox);
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(() => {
	borderBox.remove();
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('dir');
});

describe('Token', () => {
	it('renders with the custom className', async () => {
		const { root } = await draw({ class: 'test-class' });
		expect(root).toHaveClass('Token', 'test-class');
	});

	it('renders with a remove button', async () => {
		await draw({ onRemove: vi.fn() });
		await expect.element(page.getByRole('button')).toBeInTheDocument();
	});

	it('keeps its remove button from being selected with the text around it', async () => {
		const { root } = await draw({ onRemove: vi.fn() });
		const style = getComputedStyle(part(root, 'TokenButton'));
		expect(style.userSelect).toBe('none');
		// Safari before 27.3 has only this name for it.
		expect(style.getPropertyValue('-webkit-user-select')).toBe('none');
	});

	it('renders button inside the token when the token also has a remove button', async () => {
		await draw({ as: 'button', onRemove: vi.fn() });
		expect(page.getByRole('button', { name: /^token/ }).element().tagName).toBe('BUTTON');
	});

	it('renders anchor inside the token when the token also has a remove button', async () => {
		await draw({ as: 'a', onRemove: vi.fn() });
		expect(page.getByText(/^token/).element().tagName).toBe('A');
	});

	for (const [size, height] of [
		['small', 16],
		['medium', 20],
		['large', 24],
		['xlarge', 32]
	] as const) {
		it(`renders all sizes: ${size}`, async () => {
			const { root } = await draw({ size, onRemove: vi.fn() });
			expect(box(root).height).toBeCloseTo(height, 1);
			// The remove button is as high as the token, and lies over its border.
			const [remove, whole] = [box(part(root, 'TokenButton')), box(root)];
			expect(remove.width).toBeCloseTo(height, 1);
			expect(remove.top).toBeCloseTo(whole.top, 1);
			expect(remove.bottom).toBeCloseTo(whole.bottom, 1);
		});
	}

	it('calls onRemove when the user clicks the remove button', async () => {
		const onRemove = vi.fn();
		await draw({ onRemove });
		await userEvent.click(page.getByRole('button'));
		expect(onRemove).toHaveBeenCalledTimes(1);
	});

	// A token may be in something to click, such as a row.
	it("doesn't click what holds the token when its remove button is clicked", async () => {
		for (const given of [{}, { as: 'button' }, { tabindex: 0 }]) {
			const [onRemove, row] = [vi.fn(), vi.fn()];
			const { root } = await draw({ ...given, onRemove }, { row });
			await userEvent.click(part(root, 'TokenButton'));
			expect(onRemove).toHaveBeenCalledTimes(1);
			expect(row).not.toHaveBeenCalled();
			await userEvent.click(part(root, 'TokenTextContainer'));
			expect(row).toHaveBeenCalledTimes(1);
		}
	});

	for (const as of ['a', 'button']) {
		it(`makes the remove button keyboard focusable for an interactive "${as}" token`, async () => {
			const onRemove = vi.fn();
			const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
			const href = as === 'a' ? '#' : undefined;
			const { root } = await draw({ as, href, text: 'label', onclick, onRemove });
			const remove = page.getByRole('button', { name: 'Remove label', exact: true });
			await expect.element(remove).toBeInTheDocument();
			expect(remove.element()).not.toHaveAttribute('tabindex');
			expect(remove.element().closest('[aria-hidden="true"]')).toBeNull();
			part(root, 'TokenTextContainer').focus();
			if (as === 'button') {
				await userEvent.tab();
				await expect.element(remove).toHaveFocus();
			}
			await userEvent.click(remove);
			expect(onRemove).toHaveBeenCalledTimes(1);
			expect(onclick).not.toHaveBeenCalled();
		});
	}

	for (const key of ['Backspace', 'Delete']) {
		it(`calls onRemove when the user keys ${key} on a focused Token`, async () => {
			const onRemove = vi.fn();
			const onkeydown = vi.fn();
			const { root } = await draw({ onRemove, onkeydown, tabindex: 0 });
			root.focus();
			await expect.element(root).toHaveFocus();
			await userEvent.keyboard('a');
			expect(onRemove).not.toHaveBeenCalled();
			await userEvent.keyboard(`{${key}}`);
			expect(onRemove).toHaveBeenCalledTimes(1);
			expect(onkeydown).toHaveBeenCalledTimes(2);
		});
	}

	it('renders with correct data-cursor-is-interactive attribute', async () => {
		for (const [given, interactive] of [
			[{ as: 'button' }, 'true'],
			[{ as: 'a' }, 'true'],
			[{ onclick: vi.fn() }, 'true'],
			[{}, 'false']
		] as const) {
			const { root } = await draw(given);
			expect(root).toHaveAttribute('data-cursor-is-interactive', interactive);
			expect(getComputedStyle(root).cursor).toBe(interactive === 'true' ? 'pointer' : 'auto');
		}
	});

	it('renders with a leadingVisual', async () => {
		const { root } = await draw({}, { visual: true });
		expect(root.querySelector('.LeadingVisualContainer > svg')).not.toBeNull();
	});
});

describe("Token, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(tokens)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(TokenCases, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(shape as keyof typeof primerMarkup))
			);
		});
	}

	it('is redrawn as what it is given changes, and gives its ref the new element', async () => {
		const bound = vi.fn<(element: Ref) => void>();
		const { root, rerender } = await draw({ as: 'a', href: '#one' }, { bound });
		expect(bound).toHaveBeenLastCalledWith(root);
		await rerender({ as: 'a', href: '#two', onRemove: vi.fn(), text: 'next' });
		const link = page.getByRole('link', { name: /^next/ });
		await expect.element(link).toHaveAttribute('href', '#two');
		await expect.poll(() => bound.mock.lastCall![0]).toBe(link.element().parentElement);
		await expect.element(page.getByRole('button', { name: 'Remove next' })).toBeInTheDocument();
		await rerender({ isSelected: true });
		const plain = page.getByText('token', { exact: true }).element().parentElement;
		expect(plain?.tagName).toBe('SPAN');
		expect(plain).toHaveAttribute('data-is-selected', 'true');
		await expect.poll(() => bound.mock.lastCall![0]).toBe(plain);
	});

	it('clicks the link or button it is, wherever it is clicked but on its remove button', async () => {
		const clicked = vi.fn();
		const onclick = (event: MouseEvent) => void clicked(event.currentTarget);
		const { root } = await draw({ as: 'button', size: 'xlarge', onclick, onRemove: vi.fn() });
		const { height } = box(root);
		await userEvent.click(root, { position: { x: 2, y: height / 2 } });
		expect(clicked.mock.calls).toEqual([[part(root, 'TokenTextContainer')]]);
	});

	// Primer's gives these to the span around the link or the button, where they do nothing.
	it('gives a link or a button beside a remove button its own attributes', async () => {
		const [onfocus, onblur, attached] = [vi.fn(), vi.fn(), vi.fn()];
		const given = { onRemove: vi.fn(), onfocus, onblur, 'aria-label': 'Named', tabindex: 0 };
		const kept = {
			id: 'me',
			title: 'Titled',
			'data-testid': 'one',
			'aria-hidden': 'false',
			dir: 'rtl'
		};
		const link = { href: '#x', target: '_blank', rel: 'noreferrer', download: '', hreflang: 'en' };
		const button = {
			type: 'button',
			name: 'n',
			value: 'v',
			form: 'f',
			formaction: '/go',
			popovertarget: 'p',
			command: 'close',
			commandfor: 'c',
			'aria-pressed': 'true'
		};
		for (const [as, own] of [
			['a', link],
			['button', button]
		] as const) {
			const { root } = await draw({
				as,
				...given,
				...kept,
				...own,
				[createAttachmentKey()]: attached
			});
			const target = part(root, 'TokenTextContainer');
			expect(target.tagName).toBe(as.toUpperCase());
			for (const [name, value] of Object.entries({
				...own,
				'aria-label': 'Named',
				tabindex: '0'
			})) {
				expect(target, name).toHaveAttribute(name, value);
				expect(root, name).not.toHaveAttribute(name);
			}
			for (const [name, value] of Object.entries(kept)) {
				expect(root, name).toHaveAttribute(name, value);
				expect(target, name).not.toHaveAttribute(name);
			}
			expect(attached).toHaveBeenLastCalledWith(root);
			target.focus();
			target.blur();
		}
		expect(onfocus).toHaveBeenCalledTimes(2);
		expect(onblur).toHaveBeenCalledTimes(2);
	});

	it('keeps every attribute on a token that is one element', async () => {
		const { root } = await draw({ tabindex: 0, 'aria-label': 'Named', onRemove: vi.fn() });
		expect(root).toHaveAttribute('tabindex', '0');
		expect(root).toHaveAttribute('aria-label', 'Named');
	});

	// Primer's disabled button has its remove button inside it, and its other disabled tokens can be
	// removed.
	for (const as of ['span', 'a', 'button']) {
		it(`can't remove a disabled ${as}`, async () => {
			const onRemove = vi.fn();
			const { root } = await draw({ as, disabled: true, onRemove, tabindex: 0 });
			expect(root.tagName).toBe(as.toUpperCase());
			expect(root).toHaveAttribute('disabled');
			expect(root.querySelector('button')).toBeNull();
			expect(root.textContent.trim()).toBe('token');
			root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
			expect(onRemove).not.toHaveBeenCalled();
		});
	}

	// Primer's stylesheet asks for an attribute that its component doesn't set.
	for (const [name, given, hovers] of [
		['a link', { as: 'a' }, true],
		['a link with a remove button', { as: 'a', onRemove: () => {} }, true],
		['a button', { as: 'button' }, true],
		['a span that can be clicked', { onclick: () => {} }, true],
		['a disabled button', { as: 'button', disabled: true }, false],
		['text', {}, false]
	] as const) {
		it(`${hovers ? 'draws' : "doesn't draw"} ${name} as one to click while hovered`, async () => {
			const { root } = await draw(given);
			const look = () => [getComputedStyle(root).color, getComputedStyle(root).boxShadow];
			const resting = [token('--fgColor-muted', 'color'), 'none'];
			expect(look()).toEqual(resting);
			// Forced, as Playwright waits for a disabled button to be enabled.
			await userEvent.hover(root, { force: true });
			await expect.poll(() => root.matches(':hover')).toBe(true);
			expect(look()).toEqual(
				hovers
					? [token('--fgColor-default', 'color'), token('--shadow-resting-medium', 'box-shadow')]
					: resting
			);
		});
	}

	it("draws its colors from Primer's tokens, and a selected one's", async () => {
		for (const [given, color, border] of [
			[{}, '--fgColor-muted', '--borderColor-muted'],
			[{ isSelected: true }, '--fgColor-default', '--borderColor-emphasis']
		] as const) {
			const style = getComputedStyle((await draw(given)).root);
			expect(style.color).toBe(token(color, 'color'));
			expect(style.borderTopColor).toBe(token(border, 'color'));
			expect(style.borderTopWidth).toBe('1px');
			expect(style.backgroundColor).toBe(token('--bgColor-neutral-muted', 'background-color'));
		}
	});

	it("takes the app's border width", async () => {
		const { root } = await draw({ style: 'border-width: 3px' });
		expect(getComputedStyle(root).borderTopWidth).toBe('3px');
	});

	// Primer's are always as in left-to-right text.
	for (const dir of ['ltr', 'rtl'] as const) {
		for (const [size, padding, gap, visualGap] of [
			['medium', 6, 4, 4],
			['large', 8, 6, 6]
		] as const) {
			it(`spaces the parts of a ${size} token, in ${dir}`, async () => {
				document.documentElement.dir = dir;
				const { root } = await draw({ size, onRemove: vi.fn() }, { visual: true });
				const [whole, visual, text, remove] = [
					box(root),
					...['LeadingVisualContainer', 'TokenTextContainer', 'TokenButton'].map((name) =>
						box(part(root, name))
					)
				];
				const before = (a: DOMRect, b: DOMRect) =>
					dir === 'ltr' ? b.left - a.right : a.left - b.right;
				const [start, end] =
					dir === 'ltr'
						? [visual.left - whole.left, whole.right - remove.right]
						: [whole.right - visual.right, remove.left - whole.left];
				expect(start).toBeCloseTo(padding + 1, 1);
				expect(before(visual, text)).toBeCloseTo(visualGap, 1);
				// The remove button is moved by 1 pixel, over the token's border.
				expect(before(text, remove)).toBeCloseTo(gap + 1, 1);
				expect(end).toBeCloseTo(0, 1);
			});
		}
	}

	it('is cut short with an ellipsis where there is no room for its text', async () => {
		const { root } = await draw({ text: 'A long name for a token', style: 'max-width: 80px' });
		const text = part(root, 'TokenTextContainer');
		expect(box(root).width).toBeCloseTo(80, 1);
		expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
		expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
	});

	// Primer's has no such rule, and draws a selected token as it does the others.
	it("draws a selected token in the system's colors when colors are forced", async () => {
		await draw({ isSelected: true });
		const [rule, ...others] = forcedColorsRules('Token');
		expect(others).toEqual([]);
		// As specific as the rule for a hovered token, and after it.
		expect(rule.selectorText).toMatch(/^\.Token[\w.-]*\[data-is-selected="true"\][\w.-]*$/);
		expect(rule.style.color.toLowerCase()).toBe('highlighttext');
		expect(rule.style.backgroundColor.toLowerCase()).toBe('highlight');
		expect(rule.style.borderTopColor.toLowerCase()).toBe('highlight');
		// Safari has no such property, and drops the declaration.
		const adjust = CSS.supports('forced-color-adjust', 'none') ? 'none' : '';
		expect(rule.style.getPropertyValue('forced-color-adjust')).toBe(adjust);
	});
});
