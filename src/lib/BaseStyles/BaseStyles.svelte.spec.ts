// @primer/react 38.50.0's own tests (packages/react/src/__tests__/BaseStyles.test.tsx), and tests
// of the stylesheet, which Primer checks by screenshot. Primer's to-do test of styling props is
// left out: BaseStyles takes no such props.
import '@primer/primitives/dist/css/functional/themes/light.css';
import '@primer/primitives/dist/css/functional/typography/typography.css';
import { createRawSnippet } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import BaseStyles from './BaseStyles.svelte';
import LinksInBaseStyles from './LinksInBaseStyles.test.svelte';
import StyledLink from './StyledLink.test.svelte';
import type { BaseStylesProps } from './types.js';

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));

async function draw(props: BaseStylesProps = {}) {
	const { container } = await render(BaseStyles, { children: html('<p>Hello</p>'), ...props });
	const root = container.querySelector('[data-component="BaseStyles"]');
	if (!(root instanceof HTMLElement)) throw new Error('No BaseStyles drawn');
	return root;
}

function element<T extends Element>(selector: string, type: new () => T): T {
	const found = document.querySelector(selector);
	if (!(found instanceof type)) throw new Error(`No ${selector}`);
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
	document.getElementById('author-focus')?.remove();
});

describe('BaseStyles', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class' });
		const roots = document.getElementsByClassName('BaseStyles');
		expect(roots).toHaveLength(1);
		expect(roots[0]).toHaveClass('test-class');
	});

	it('renders BaseStyles with data-component attribute', async () => {
		await draw();
		const hello = page.getByText('Hello', { exact: true }).element();
		expect(hello.parentElement).toHaveAttribute('data-component', 'BaseStyles');
	});

	it("draws what Primer's snapshot has", async () => {
		const root = await draw();
		expect(root.tagName).toBe('DIV');
		expect(Object.fromEntries(Array.from(root.attributes, (a) => [a.name, a.value]))).toEqual({
			class: 'BaseStyles',
			'data-component': 'BaseStyles',
			'data-portal-root': 'true'
		});
	});

	it('accepts className and style props', async () => {
		const root = await draw({ class: 'test-classname', style: 'margin: 10px' });
		expect(root).toHaveClass('test-classname');
		expect(root).toHaveStyle({ margin: '10px' });
	});

	it('draws the element `as` names', async () => {
		expect((await draw({ as: 'main' })).tagName).toBe('MAIN');
	});

	it("draws text in Primer's type and its default colour", async () => {
		const root = getComputedStyle(await draw());
		// Chromium quotes a family name that has spaces; WebKit does not.
		expect(root.fontFamily.replaceAll('"', '')).toMatch(/^Mona Sans VF, -apple-system/);
		expect(parseFloat(root.lineHeight) / parseFloat(root.fontSize)).toBe(1.5);
		expect(root.color).toBe('rgb(31, 35, 40)');
	});

	it('colours its text from `color`', async () => {
		expect(await draw({ color: 'rgb(255, 0, 0)' })).toHaveStyle({ color: 'rgb(255, 0, 0)' });
	});

	it('takes its font and line height from custom properties', async () => {
		const root = await draw({
			style: '--BaseStyles-fontFamily: serif; --BaseStyles-lineHeight: 2'
		});
		const computed = getComputedStyle(root);
		expect(computed.fontFamily).toBe('serif');
		expect(parseFloat(computed.lineHeight) / parseFloat(computed.fontSize)).toBe(2);
	});

	it("sets the page's box sizing, body margin and table borders", async () => {
		await draw({ children: html('<table><tbody><tr><td>Cell</td></tr></tbody></table>') });
		expect(getComputedStyle(document.body).margin).toBe('0px');
		expect(getComputedStyle(element('td', HTMLTableCellElement)).boxSizing).toBe('border-box');
		expect(getComputedStyle(element('table', HTMLTableElement)).borderCollapse).toBe('collapse');
	});

	it('gives inputs the colour scheme of the colour mode', async () => {
		await draw({ children: html('<input aria-label="Name" />') });
		const input = element('input', HTMLInputElement);
		expect(getComputedStyle(input).colorScheme).toBe('light');
		document.documentElement.dataset.colorMode = 'dark';
		expect(getComputedStyle(input).colorScheme).toBe('dark');
	});

	it("follows the device's colour scheme in auto mode", async () => {
		document.documentElement.dataset.colorMode = 'auto';
		await draw();
		expect(window.matchMedia('(prefers-color-scheme: light)').matches).toBe(true);
		expect(getComputedStyle(document.documentElement).colorScheme).toBe('light');
	});
});

describe("BaseStyles' links", () => {
	it('are the accent colour, underlined only on hover', async () => {
		await draw({ children: html('<a href="#plain">Plain</a>') });
		const link = page.getByRole('link', { name: 'Plain' });
		// The pointer stays where an earlier test left it, which may be where the link is drawn.
		await userEvent.unhover(link);
		const style = getComputedStyle(link.element());
		expect(style.color).toBe('rgb(9, 105, 218)');
		expect(style.textDecorationLine).toBe('none');
		await userEvent.hover(link);
		expect(style.textDecorationLine).toBe('underline');
	});

	it('give way to a style of their own, hovered or not', async () => {
		await render(StyledLink);
		const link = page.getByRole('link', { name: 'Styled' });
		expect(link.element().closest('[data-component="BaseStyles"]')).not.toBeNull();
		const style = getComputedStyle(link.element());
		expect(style.color).toBe('rgb(0, 128, 0)');
		await userEvent.hover(link);
		expect(style.textDecorationLine).toBe('none');
	});

	// Where Link's rules and BaseStyles' are equally specific, the later stylesheet wins, and an app
	// puts them in the order it imports the two components.
	for (const last of ['BaseStyles', 'Link']) {
		it(`pass over Primer's Link, hovered or not, with ${last}'s stylesheet last`, async () => {
			await render(LinksInBaseStyles);
			const order = [...document.head.querySelectorAll('style')];
			const sheet = document.querySelector(`style[data-vite-dev-id*="/${last}/${last}.svelte?"]`);
			if (!sheet) throw new Error(`No stylesheet for ${last}`);
			document.head.append(sheet);
			try {
				const muted = page.getByRole('link', { name: 'Muted' });
				await userEvent.unhover(muted);
				const mutedStyle = getComputedStyle(muted.element());
				expect(mutedStyle.color).toBe('rgb(89, 99, 110)');
				await userEvent.hover(muted);
				expect(mutedStyle.color).toBe('rgb(9, 105, 218)');
				expect(mutedStyle.textDecorationLine).toBe('none');
				const inline = page.getByRole('link', { name: 'Inline' });
				await userEvent.unhover(inline);
				const inlineStyle = getComputedStyle(inline.element());
				expect(inlineStyle.textDecorationLine).toBe('underline');
				await userEvent.hover(inline);
				expect(inlineStyle.textDecorationLine).toBe('none');
			} finally {
				for (const style of order) document.head.append(style);
			}
		});
	}
});

describe("BaseStyles' focus rules", () => {
	beforeEach(() => {
		const author = document.createElement('style');
		author.id = 'author-focus';
		author.textContent = 'button:focus { outline: 3px solid red; box-shadow: 0 0 0 3px red; }';
		document.head.append(author);
	});

	it('draw no focus ring on a button focused by the mouse', async () => {
		await draw({ children: html('<button>Save</button>') });
		const button = page.getByRole('button', { name: 'Save' });
		await userEvent.click(button);
		expect(button.element()).toHaveFocus();
		const style = getComputedStyle(button.element());
		expect(style.outlineStyle).toBe('none');
		expect(style.boxShadow).toBe('none');
	});

	it('leave the focus ring on a button reached by the keyboard', async () => {
		await draw({ children: html('<div><input aria-label="Name" /><button>Save</button></div>') });
		await userEvent.click(page.getByRole('textbox', { name: 'Name' }));
		await userEvent.keyboard('{Tab}');
		const button = page.getByRole('button', { name: 'Save' }).element();
		expect(button).toHaveFocus();
		expect(getComputedStyle(button).outlineStyle).toBe('solid');
	});
});
