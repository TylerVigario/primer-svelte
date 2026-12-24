// @primer/react 38.50.0's own tests (packages/react/src/Truncate/Truncate.test.tsx), case by case,
// and tests of the markup and the stylesheet, which Primer checks by screenshot. Primer's test of a
// component of the app's own as `as` isn't ported: the port takes none but Link.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { AnyComponent } from '../../testing/AnyComponent.js';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	truncates,
	withSortedAttributes
} from '../../testing/TruncateMarkup.js';
import Link from '../Link/Link.svelte';
import RefOf from '../RefOf.test.svelte';
import Truncate from './Truncate.svelte';
import TruncateText from './TruncateText.test.svelte';
import type { TruncateAs, TruncateProps } from './types.js';

// Truncate as RefOf takes it.
const any = (component: unknown) => component as AnyComponent;

const long = 'some/very/long/branch/name/that/does/not/fit';

async function draw(props: Partial<TruncateProps<TruncateAs>> & { text?: string } = {}) {
	const drawn = await render(TruncateText, { title: 'a-long-branch-name', ...props });
	const truncate = drawn.container.firstElementChild;
	if (!(truncate instanceof HTMLElement)) throw new Error('No Truncate drawn');
	return { ...drawn, truncate };
}

// What a colour token computes to here.
function token(name: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	probe.style.color = `var(${name})`;
	document.body.append(probe);
	const value = getComputedStyle(probe).color;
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

describe('Truncate', () => {
	it('renders with the custom className', async () => {
		const { truncate } = await draw({ class: 'test-class' });
		expect(truncate).toHaveClass('Truncate', 'test-class');
	});

	it('renders a <div> by default', async () => {
		await draw();
		expect(page.getByTitle('a-long-branch-name').element().nodeName).toEqual('DIV');
	});

	it('respects the maxWidth prop', async () => {
		await draw({ maxWidth: 250 });
		await expect.element(page.getByTitle('a-long-branch-name')).toHaveStyle({ maxWidth: '250px' });
	});

	it('respects the inline prop', async () => {
		await draw({ inline: true });
		await expect
			.element(page.getByTitle('a-long-branch-name'))
			.toHaveStyle({ display: 'inline-block' });
	});

	it('passes the inline prop through to the `as` component', async () => {
		await draw({
			as: Link,
			href: 'https://example.com',
			title: 'https://example.com',
			maxWidth: 600,
			inline: true,
			text: 'https://example.com'
		});
		const link = page.getByRole('link', { name: 'https://example.com', exact: true });
		expect(link.element().nodeName).toEqual('A');
		await expect.element(link).toHaveAttribute('data-inline', 'true');
		await expect.element(link).toHaveAttribute('data-component', 'Link');
		await expect.element(link).toHaveStyle({ display: 'inline-block' });
	});

	it('does not pass the inline prop to DOM elements', async () => {
		await draw({ as: 'span', inline: true });
		await expect.element(page.getByTitle('a-long-branch-name')).not.toHaveAttribute('inline');
	});
});

describe("Truncate, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(truncates)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it.each([
		['a div', {}],
		['a Link', { as: Link, href: '#a' }]
	] as const)('cuts text that is too long short with an ellipsis, as %s', async (_, props) => {
		const { truncate } = await draw({ ...props, maxWidth: 100, text: long });
		const style = getComputedStyle(truncate);
		expect(style.display).toBe('block');
		expect(style.whiteSpace).toBe('nowrap');
		expect(style.overflow).toBe('hidden');
		expect(style.textOverflow).toBe('ellipsis');
		expect(style.width).toBe('100px');
		expect(truncate.scrollWidth).toBeGreaterThan(truncate.clientWidth);
	});

	it.each([
		['a div', {}],
		['a Link', { as: Link, href: '#a' }]
	] as const)('sits at the top of its line, inline, as %s', async (_, props) => {
		const { truncate } = await draw({ ...props, inline: true, text: long });
		const style = getComputedStyle(truncate);
		expect(style.display).toBe('inline-block');
		expect(style.verticalAlign).toBe('top');
		expect(style.width).toBe('125px');
	});

	it.each([
		['a div', {}],
		['a Link', { as: Link, href: '#a' }]
	] as const)('shows the whole text on hover when expandable, as %s', async (_, props) => {
		const { truncate, rerender } = await draw({ ...props, text: long });
		await userEvent.hover(truncate);
		expect(getComputedStyle(truncate).maxWidth).toBe('125px');
		await rerender({ expandable: true });
		expect(getComputedStyle(truncate).maxWidth).toBe('10000px');
		await userEvent.unhover(truncate);
		expect(getComputedStyle(truncate).maxWidth).toBe('125px');
	});

	// Primer's stylesheet takes false for true.
	it.each([
		['a div', {}],
		['a Link', { as: Link, href: '#a' }]
	] as const)('is neither inline nor expandable when each is false, as %s', async (_, props) => {
		const { truncate, rerender } = await draw({
			...props,
			inline: false,
			expandable: false,
			text: long
		});
		await userEvent.hover(truncate);
		const style = getComputedStyle(truncate);
		expect(style.display).toBe('block');
		expect(style.verticalAlign).toBe('baseline');
		expect(style.maxWidth).toBe('125px');
		await rerender({ inline: true, expandable: true });
		expect(style.display).toBe('inline-block');
		expect(style.maxWidth).toBe('10000px');
		await rerender({ inline: false, expandable: false });
		expect(style.display).toBe('block');
		expect(style.maxWidth).toBe('125px');
	});

	it("keeps Link's own look: its colour, and an underline while the pointer is over it", async () => {
		const { truncate } = await draw({ as: Link, href: '#a', text: long });
		expect(getComputedStyle(truncate).color).toBe(token('--fgColor-accent'));
		expect(getComputedStyle(truncate).textDecorationLine).toBe('none');
		await userEvent.hover(truncate);
		expect(getComputedStyle(truncate).textDecorationLine).toBe('underline');
	});

	it("leaves alone a page's own element of the class Truncate", async () => {
		const own = Object.assign(document.createElement('div'), { className: 'Truncate' });
		document.body.append(own);
		await draw({ as: Link, href: '#a', text: long });
		await draw({ text: long });
		expect(getComputedStyle(own).textOverflow).toBe('clip');
		expect(getComputedStyle(own).whiteSpace).toBe('normal');
		own.remove();
	});

	it('follows its width, styles and title as they change', async () => {
		const { truncate, rerender } = await draw({ text: long });
		await rerender({ maxWidth: '40%', style: 'color: rgb(0, 128, 0);', title: 'Other' });
		expect(getComputedStyle(truncate).maxWidth).toBe('40%');
		expect(getComputedStyle(truncate).color).toBe('rgb(0, 128, 0)');
		expect(truncate).toHaveAttribute('title', 'Other');
		await rerender({ maxWidth: undefined, style: undefined });
		expect(getComputedStyle(truncate).maxWidth).toBe('125px');
		expect(getComputedStyle(truncate).color).not.toBe('rgb(0, 128, 0)');
	});

	it('gives its ref the new element as it changes between an element and a Link', async () => {
		const set = vi.fn();
		const { container, rerender } = await render(RefOf, {
			component: any(Truncate),
			given: { title: 'Name' },
			set
		});
		expect(set.mock.lastCall![0]).toBe(container.querySelector('div.Truncate'));
		await rerender({ given: { title: 'Name', as: Link } });
		expect(container.querySelector('a.Truncate')).not.toBeNull();
		expect(set.mock.lastCall![0]).toBe(container.querySelector('a.Truncate'));
		await rerender({ given: { title: 'Name', as: 'span' } });
		expect(container.querySelector('span.Truncate')).not.toBeNull();
		expect(set.mock.lastCall![0]).toBe(container.querySelector('span.Truncate'));
	});
});
