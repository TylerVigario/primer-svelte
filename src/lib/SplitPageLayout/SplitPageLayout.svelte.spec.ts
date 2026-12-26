// @primer/react 38.50.0's own tests (packages/react/src/SplitPageLayout/SplitPageLayout.test.tsx), and
// tests of how it is drawn, beside Primer's own markup and stylesheet. PageLayout's tests cover what it
// is made of.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { looks, primerSheet } from '../../testing/PageLayoutLooks.js';
import serverMarkup from '../../testing/SplitPageLayout.server.txt?raw';
import { layouts, primerMarkup } from '../../testing/SplitPageLayoutMarkup.js';
import SplitPageLayoutBound from './SplitPageLayoutBound.test.svelte';
import SplitPageLayoutCases from './SplitPageLayoutCases.test.svelte';

const pageSheet = Object.assign(document.createElement('style'), {
	// As Primer's BaseStyles sizes everything.
	textContent: '* { box-sizing: border-box; } body { margin: 0; }'
});

beforeEach(async () => {
	document.head.append(pageSheet);
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	await page.viewport(1280, 800);
});

afterEach(() => {
	pageSheet.remove();
	primerSheet.remove();
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	vi.restoreAllMocks();
});

describe('SplitPageLayout', () => {
	it('renders data-component attributes for all components', async () => {
		const { container } = await render(SplitPageLayoutCases, layouts.everything);
		expect(container.querySelector('*')).toHaveAttribute('data-component', 'SplitPageLayout');
		for (const part of ['Header', 'Content', 'Pane', 'Sidebar', 'Footer'])
			expect(
				container.querySelector(`[data-component="SplitPageLayout.${part}"]`)
			).toBeInTheDocument();
	});

	it('renders Pane with a custom ID', async () => {
		await render(SplitPageLayoutCases, { pane: { id: 'customId' } });
		await expect.element(page.getByText('Pane')).toHaveAttribute('id', 'customId');
	});

	it('applies custom class', async () => {
		const { container } = await render(SplitPageLayoutCases, {
			...layouts.everything,
			layout: { class: 'custom-class' }
		});
		expect(container.querySelector('*')).toHaveClass('custom-class');
	});
});

describe("SplitPageLayout, beyond Primer's tests", () => {
	it.each([600, 768, 1012, 1400])(
		"is laid out as Primer's in a viewport %i pixels wide",
		async (width) => {
			await page.viewport(width, 800);
			document.head.append(primerSheet);
			const theirs = document.body.appendChild(document.createElement('div'));
			for (const [shape, props] of Object.entries(layouts)) {
				theirs.innerHTML = primerMarkup[shape];
				const expected = looks(theirs.firstElementChild!);
				theirs.replaceChildren();
				const { container, unmount } = await render(SplitPageLayoutCases, props);
				expect(looks(container.querySelector('.PageLayoutRoot')!), shape).toEqual(expected);
				await unmount();
			}
			theirs.remove();
		}
	);

	it('hands the widths of its pane and sidebar over', async () => {
		await page.viewport(1600, 800);
		await render(SplitPageLayoutBound);
		const widths = page.getByRole('status');
		await expect.element(widths).toHaveTextContent('300 400');
		const [sidebar, pane] = page.getByRole('slider').elements() as HTMLElement[];
		pane.focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(widths).toHaveTextContent('303 400');
		sidebar.focus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(widths).toHaveTextContent('303 397');
	});

	it('keeps a width that is not bound, in localStorage and when it is drawn again', async () => {
		localStorage.removeItem('paneWidth');
		const { container, rerender } = await render(SplitPageLayoutCases, {
			pane: { resizable: true }
		});
		const pane = container.querySelector('.Pane')!;
		(page.getByRole('slider').element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowRight}');
		expect(localStorage.getItem('paneWidth')).toBe('299');
		await rerender({ pane: { resizable: true, class: 'again' } });
		expect(pane.parentElement).toHaveClass('again');
		expect(pane.getBoundingClientRect().width).toBeCloseTo(299, 0);
		localStorage.removeItem('paneWidth');
	});

	it('takes over what the server drew, as it is', async () => {
		const warn = vi.spyOn(console, 'warn');
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		const app = hydrate(SplitPageLayoutCases, { target, props: layouts.everything });
		flushSync();
		expect(warn).not.toHaveBeenCalled();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		await unmount(app);
		target.remove();
	});
});
