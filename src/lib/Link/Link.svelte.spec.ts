// @primer/react 38.50.0's own tests (packages/react/src/Link/__tests__/Link.test.tsx), case by
// case, and tests of the markup and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	links,
	primerMarkup,
	withSortedAttributes,
	type LinkCase
} from '../../testing/LinkMarkup.js';
import LinkWords from './LinkWords.test.svelte';

async function draw(props: LinkCase = {}) {
	const drawn = await render(LinkWords, props);
	const link = drawn.container.querySelector('.Link');
	if (!(link instanceof HTMLElement)) throw new Error('No Link drawn');
	return { ...drawn, link };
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

// The link's color and underline, with the pointer on it or off it. The pointer stays where an
// earlier test left it, which may be where the link is drawn.
async function looks(link: HTMLElement, hovered: boolean) {
	if (hovered) await userEvent.hover(link);
	else await userEvent.unhover(link);
	const style = getComputedStyle(link);
	return { color: style.color, line: style.textDecorationLine };
}

function pageStyle(rules: string) {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = rules;
	document.head.append(style);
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

describe('Link', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const links = document.getElementsByClassName('Link');
		expect(links).toHaveLength(1);
		expect(links[0]).toHaveClass('test-class');
	});

	it('passes href down to link element', async () => {
		const { link } = await draw({ href: 'https://github.com' });
		expect(link).toHaveAttribute('href', 'https://github.com');
	});

	// Primer's hoverColor has no effect: this reads the theme's accent, which Primer's tests load
	// as these do. Vitest's toHaveStyle can't parse a custom property, so it is read directly.
	it('respects hoverColor prop', async () => {
		const { link } = await draw({ hoverColor: 'accent.fg' });
		expect(getComputedStyle(link).getPropertyValue('--fgColor-accent')).toBe('#0969da');
	});

	it('applies button styles when rendering a button element', async () => {
		const { link } = await draw({ as: 'button' });
		expect(link.tagName).toBe('BUTTON');
	});

	it('respects the "muted" prop', async () => {
		const { link } = await draw({ muted: true });
		expect(link).toHaveAttribute('data-muted', 'true');
		expect(link).not.toHaveAttribute('muted');
	});

	it('logs a warning when trying to render invalid "as" prop', async () => {
		const consoleSpy = vi.spyOn(globalThis.console, 'error').mockImplementation(() => {});

		await draw({ as: 'i' as 'span' });
		expect(consoleSpy).toHaveBeenCalled();

		consoleSpy.mockRestore();
	});

	describe('data-component attributes', () => {
		it('should have data-component="Link" on the link element', async () => {
			const { container } = await draw({ href: '#', text: 'Test' });
			expect(container.querySelector('[data-component="Link"]')).toBeInTheDocument();
		});
	});
});

describe("Link, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(links)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			// Drawn as a span, it logs that it should be an a or a button, as Primer's does.
			const error = vi.spyOn(console, 'error').mockImplementation(() => {});
			try {
				const { container } = await draw(props);
				expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
					withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
				);
				expect(error).toHaveBeenCalledTimes(props.as === 'span' ? 1 : 0);
			} finally {
				error.mockRestore();
			}
		});
	}

	it("logs, in Primer's words, once, the element it was first drawn as, when not an a or button", async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		try {
			const { link, rerender } = await draw({ as: 'span', text: 'Home' });
			expect(error.mock.calls).toEqual([
				[
					'Error: Found `Link` component that renders an inaccessible element',
					link,
					'Please ensure `Link` always renders as <a> or <button>'
				]
			]);
			await rerender({ as: 'a' });
			await rerender({ as: 'span' });
			expect(error).toHaveBeenCalledTimes(1);
		} finally {
			error.mockRestore();
		}
	});

	it('logs nothing drawn as an a or a button', async () => {
		const { unmount } = await draw({ href: '/', text: 'Home' });
		await expect.element(page.getByRole('link', { name: 'Home' })).toBeVisible();
		await unmount();
		await draw({ as: 'button', text: 'Go' });
		await expect.element(page.getByRole('button', { name: 'Go' })).toBeVisible();
	});

	it('follows its element, muted and inline as they change', async () => {
		const { container, rerender } = await draw({ href: '/', text: 'Home' });
		await rerender({ muted: true, inline: true });
		let link = container.querySelector('.Link')!;
		expect(link).toHaveAttribute('data-muted', 'true');
		expect(link).toHaveAttribute('data-inline', 'true');
		await rerender({ muted: undefined, inline: false });
		expect(link).not.toHaveAttribute('data-muted');
		expect(link).toHaveAttribute('data-inline', 'false');
		await rerender({ as: 'button', href: undefined, type: 'button' });
		link = container.querySelector('.Link')!;
		expect(link.tagName).toBe('BUTTON');
		expect(link).toHaveAttribute('data-inline', 'false');
	});

	describe('styles', () => {
		it('is the accent color, with no underline until hovered', async () => {
			const { link } = await draw({ href: '/', text: 'Home' });
			const accent = token('--fgColor-accent', 'color');
			expect(await looks(link, false)).toEqual({ color: accent, line: 'none' });
			expect(getComputedStyle(link).textUnderlineOffset).toBe('0.8px');
			expect(await looks(link, true)).toEqual({ color: accent, line: 'underline' });
		});

		it('is muted until hovered, then the accent color, with no underline', async () => {
			const { link } = await draw({ href: '/', muted: true, text: 'Home' });
			expect(await looks(link, false)).toEqual({
				color: token('--fgColor-muted', 'color'),
				line: 'none'
			});
			expect(await looks(link, true)).toEqual({
				color: token('--fgColor-accent', 'color'),
				line: 'none'
			});
		});

		it('is underlined inline, until hovered, where the page asks for link underlines', async () => {
			const { link } = await draw({ underlines: 'true', href: '/', inline: true, text: 'Home' });
			expect((await looks(link, false)).line).toBe('underline');
			expect((await looks(link, true)).line).toBe('none');
		});

		it('is underlined only on hover where the page asks for none, or when not inline', async () => {
			for (const props of [
				{ underlines: 'false', href: '/', inline: true, text: 'Home' },
				{ underlines: 'true', href: '/', text: 'Home' }
			] as const) {
				const { link, unmount } = await draw(props);
				expect((await looks(link, false)).line).toBe('none');
				expect((await looks(link, true)).line).toBe('underline');
				await unmount();
			}
		});

		it("drawn as a button, sheds the button's own look and takes its font and text size from around it", async () => {
			const { link } = await draw({ as: 'button', type: 'button', text: 'Go' });
			link.parentElement!.style.font = '40px monospace';
			const style = getComputedStyle(link);
			expect(style.display).toBe('inline-block');
			for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
				expect(style[`padding${side}`]).toBe('0px');
				expect(style[`border${side}Width`]).toBe('0px');
			}
			expect(style.fontSize).toBe('40px');
			expect(style.fontFamily).toBe('monospace');
			expect(style.whiteSpace).toBe('nowrap');
			expect(style.cursor).toBe('pointer');
			expect(style.userSelect).toBe('none');
			// Safari before 27.3 has only this name for it.
			expect(style.getPropertyValue('-webkit-user-select')).toBe('none');
			expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
			expect(style.appearance).toBe('none');
			expect(style.color).toBe(token('--fgColor-accent', 'color'));
		});

		it('drawn as an a, keeps its own display and white-space', async () => {
			const { link } = await draw({ href: '/', text: 'Home' });
			const style = getComputedStyle(link);
			expect(style.display).toBe('inline');
			expect(style.whiteSpace).toBe('normal');
		});

		it("is outranked by any rule of the app's own for its element, as Primer's is", async () => {
			pageStyle('a { color: rgb(0, 128, 0); text-decoration: line-through; }');
			const { link } = await draw({ href: '/', muted: true, text: 'Home' });
			expect(await looks(link, false)).toEqual({ color: 'rgb(0, 128, 0)', line: 'line-through' });
		});
	});
});
