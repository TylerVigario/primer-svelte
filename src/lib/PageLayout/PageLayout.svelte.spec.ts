// @primer/react 38.50.0's own tests (packages/react/src/PageLayout/PageLayout.test.tsx), case by case,
// but for those of resizing, which are in PageLayoutResize.svelte.spec.ts, and tests of the markup, of
// the stylesheet, beside Primer's own, and of where the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/PageLayout.server.txt?raw';
import {
	asDrawn,
	asPorted,
	layouts,
	primerMarkup,
	withSortedAttributes,
	type PageLayoutCase
} from '../../testing/PageLayoutMarkup.js';
import primerStyles from '../../testing/PageLayoutPrimer.css?raw';
import PageLayoutCases from './PageLayoutCases.test.svelte';
import PageLayoutLoading from './PageLayoutLoading.test.svelte';
import PageLayoutSpaces from './PageLayoutSpaces.test.svelte';

const all: PageLayoutCase = { header: {}, content: {}, pane: {}, sidebar: {}, footer: {} };

async function draw(props: PageLayoutCase) {
	const drawn = await render(PageLayoutCases, props);
	const part = (name: string) => drawn.container.querySelector<HTMLElement>(`.${name}`)!;
	return { ...drawn, part };
}

const styleOf = (element: Element) => getComputedStyle(element);
const shown = (element: Element) => element.getClientRects().length > 0;

const primerSheet = Object.assign(document.createElement('style'), { textContent: primerStyles });
const pageSheet = Object.assign(document.createElement('style'), {
	// As Primer's BaseStyles sizes everything.
	textContent: '* { box-sizing: border-box; } body { margin: 0; } .low { height: 5px !important; }'
});

// Every property Primer's stylesheet sets, but the custom ones.
function propertiesIn(rules: CSSRuleList, names = new Set<string>()) {
	for (const rule of rules) {
		if (rule instanceof CSSStyleRule)
			for (const name of rule.style) if (!name.startsWith('--')) names.add(name);
		if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule)
			propertiesIn(rule.cssRules, names);
	}
	return names;
}

// How an element and all in it are drawn, by those properties, and where, from the element's corner.
function looks(root: Element) {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(primerStyles);
	const names = [...propertiesIn(sheet.cssRules)];
	const from = root.getBoundingClientRect();
	return [root, ...root.querySelectorAll('*')].map((element) => {
		const [style, box] = [styleOf(element), element.getBoundingClientRect()];
		return {
			of: element.className.replace(/prc-PageLayout-|-[\w-]{5}(?= |$)| ?svelte-\w+/g, ''),
			box: [box.x - from.x, box.y - from.y, box.width, box.height].map((n) => n.toFixed(1)),
			...Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
		};
	});
}

beforeEach(async () => {
	document.head.append(pageSheet);
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	await page.viewport(1280, 800);
});

afterEach(() => {
	pageSheet.remove();
	primerSheet.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	vi.restoreAllMocks();
});

describe('PageLayout', () => {
	it.each([
		['the layout', 'layout', 'PageLayoutRoot'],
		['PageLayout.Header', 'header', 'Header'],
		['PageLayout.Content', 'content', 'ContentWrapper'],
		['PageLayout.Pane', 'pane', 'PaneWrapper'],
		['PageLayout.Sidebar', 'sidebar', 'SidebarWrapper'],
		['PageLayout.Footer', 'footer', 'FooterWrapper']
	] as const)('renders with the custom className: %s', async (_, name, own) => {
		const { part } = await draw({ ...all, [name]: { class: 'custom-class' } });
		expect(part('custom-class').classList).toContain(own);
	});

	// Its snapshots, of the default and the condensed layout, of dividers and of a pane on another side
	// when narrow, are among the markup below.

	it('can hide pane when narrow', async () => {
		await page.viewport(600, 800);
		const { part } = await draw({ ...all, pane: { hidden: { narrow: true } } });
		expect(shown(part('Pane'))).toBe(false);
	});

	it('shows all subcomponents by default', async () => {
		const { part } = await draw({ ...all, pane: { hidden: { narrow: true } } });
		for (const name of ['Header', 'Content', 'Pane', 'Sidebar', 'FooterWrapper'])
			expect(shown(part(name))).toBe(true);
	});

	it('renders data-component attributes for PageLayout and exported subcomponents', async () => {
		const { container } = await draw(all);
		for (const name of [
			'PageLayout',
			'PageLayout.Header',
			'PageLayout.Content',
			'PageLayout.Pane',
			'PageLayout.Sidebar',
			'PageLayout.Footer',
			'PageLayout.HorizontalDivider',
			'PageLayout.VerticalDivider'
		])
			expect(container.querySelector(`[data-component="${name}"]`)).toBeInTheDocument();
	});

	it('should support labeling landmarks through `aria-label`', async () => {
		await draw({
			header: { 'aria-label': 'Banner' },
			content: { 'aria-label': 'Main' },
			pane: {},
			footer: { 'aria-label': 'Info' }
		});
		await expect.element(page.getByRole('banner')).toHaveAccessibleName('Banner');
		await expect.element(page.getByRole('main')).toHaveAccessibleName('Main');
		await expect.element(page.getByRole('contentinfo')).toHaveAccessibleName('Info');
	});

	it('should support labeling landmarks through `aria-labelledby`', async () => {
		const labels = document.createElement('div');
		labels.innerHTML = '<b id="one">Banner</b><b id="two">Main</b><b id="three">Info</b>';
		document.body.append(labels);
		await draw({
			header: { 'aria-labelledby': 'one' },
			content: { 'aria-labelledby': 'two' },
			pane: {},
			footer: { 'aria-labelledby': 'three' }
		});
		await expect.element(page.getByRole('banner')).toHaveAccessibleName('Banner');
		await expect.element(page.getByRole('main')).toHaveAccessibleName('Main');
		await expect.element(page.getByRole('contentinfo')).toHaveAccessibleName('Info');
		labels.remove();
	});

	describe('PageLayout.Content', () => {
		it('should support a custom element type with the `as` prop', async () => {
			const { part } = await draw({ content: { as: 'div' } });
			expect(part('ContentWrapper').nodeName).toBe('DIV');
		});
	});

	describe('PageLayout.Sidebar', () => {
		it.each([
			{ padding: 'condensed', expectedPadding: '16px' },
			{ padding: 'normal', expectedPadding: '24px' }
		] as const)(
			'applies $padding padding when the layout has no padding',
			async ({ padding, expectedPadding }) => {
				const { part } = await draw({
					layout: { padding: 'none' },
					sidebar: { padding },
					content: {}
				});
				expect(styleOf(part('Sidebar')).padding).toBe(expectedPadding);
			}
		);

		it('SidebarWrapper should prevent shrinking', async () => {
			const { part } = await draw({
				content: {},
				sidebar: { width: { min: '256px', default: '296px', max: '768px' } }
			});
			expect(styleOf(part('SidebarWrapper')).flexShrink).toBe('0');
		});

		it('respects different position values (start, end)', async () => {
			const { part, rerender } = await draw({ content: {}, sidebar: { position: 'start' } });
			const [sidebar, content] = [part('Sidebar'), part('Content')];
			const isBefore = () =>
				part('SidebarWrapper').getBoundingClientRect().left < content.getBoundingClientRect().left;
			expect(isBefore()).toBe(true);
			await rerender({ content: {}, sidebar: { position: 'end' } });
			expect(isBefore()).toBe(false);
			expect(part('Sidebar')).toBe(sidebar);
		});

		it('supports sticky positioning', async () => {
			const { part } = await draw({ content: {}, sidebar: { sticky: true } });
			expect(styleOf(part('SidebarWrapper')).position).toBe('sticky');
		});

		it('can render fullscreen when narrow with responsiveVariant="fullscreen"', async () => {
			await page.viewport(600, 800);
			const { part } = await draw({ content: {}, sidebar: { responsiveVariant: 'fullscreen' } });
			const { x, y, width, height } = part('SidebarWrapper').getBoundingClientRect();
			expect([x, y, width, height]).toEqual([0, 0, 600, 800]);
		});
	});
});

describe("PageLayout, beyond Primer's tests", () => {
	it.each(Object.entries(layouts))("draws Primer's markup: %s", async (shape, props) => {
		// So that the widths it is given fit in it.
		await page.viewport(1600, 800);
		const { container } = await draw(props);
		// The server doesn't know the viewport the maximum comes from, and says 600.
		const withoutMaximum = (markup: string) =>
			withSortedAttributes(markup).replace(/ aria-valuemax="\d+"/g, '');
		expect(withoutMaximum(asDrawn(container.innerHTML))).toBe(
			withoutMaximum(asPorted(primerMarkup[shape]))
		);
	});

	describe("beside Primer's own markup and stylesheet", () => {
		// Where the port departs from Primer, in the viewports that show it.
		const departs = (shape: string, width: number) =>
			(width >= 768 && shape.startsWith('paneOffset')) ||
			(width >= 1400 && (shape.startsWith('paneSwitches') || shape === 'hiddenOnlyRegular'));

		it.each([600, 767, 768, 1011, 1012, 1399, 1400])(
			'is laid out the same in a viewport %i pixels wide',
			async (width) => {
				await page.viewport(width, 800);
				document.head.append(primerSheet);
				const theirs = document.body.appendChild(document.createElement('div'));
				for (const [shape, props] of Object.entries(layouts)) {
					if (departs(shape, width)) continue;
					theirs.innerHTML = primerMarkup[shape];
					const expected = looks(theirs.firstElementChild!);
					theirs.replaceChildren();
					const { part, unmount } = await draw(props);
					expect(looks(part('PageLayoutRoot')), shape).toEqual(expected);
					await unmount();
				}
				theirs.remove();
			}
		);
	});

	it.each([64, '64px', '4rem'])(
		'sticks below a header of %s, down to the bottom of the viewport',
		async (offsetHeader) => {
			const { part } = await draw({ content: {}, pane: { sticky: true, offsetHeader } });
			const style = styleOf(part('PaneWrapper'));
			expect([style.top, style.maxHeight]).toEqual(['64px', '736px']);
		}
	);

	it.each([0, '0', '0px', undefined])(
		'sticks to the top, as high as the viewport, for a header of %s',
		async (offsetHeader) => {
			const { part } = await draw({ content: {}, pane: { sticky: true, offsetHeader } });
			const style = styleOf(part('PaneWrapper'));
			expect([style.top, style.maxHeight]).toEqual(['0px', '800px']);
		}
	);

	it.each(['start', 'end'] as const)(
		'is drawn as if its pane had always been at the %s, moved there when wide',
		async (wide) => {
			await page.viewport(1400, 800);
			const pane = { divider: 'line' } as const;
			const { part, rerender } = await draw({
				content: {},
				pane: { ...pane, position: { regular: wide === 'start' ? 'end' : 'start', wide } }
			});
			const moved = looks(part('PageLayoutRoot'));
			await rerender({ pane: { ...pane, position: wide } });
			expect(moved).toEqual(looks(part('PageLayoutRoot')));
			expect(moved).toContainEqual(
				expect.objectContaining({
					of: 'PaneWrapper',
					'margin-left': wide === 'end' ? '24px' : '0px'
				})
			);
		}
	);

	it.each(['start', 'end'] as const)(
		'covers the screen from edge to edge, full screen at the %s',
		async (position) => {
			await page.viewport(600, 800);
			const { part } = await draw({
				content: {},
				sidebar: { position, responsiveVariant: 'fullscreen' }
			});
			const { left, right } = part('SidebarWrapper').getBoundingClientRect();
			expect([left, right]).toEqual([0, 600]);
		}
	);

	it('draws what is hidden on regular viewports only on wide ones, as if it were never hidden', async () => {
		await page.viewport(1399, 800);
		const { part, rerender } = await draw(layouts.hiddenOnlyRegular);
		const parts = ['Header', 'ContentWrapper', 'PaneWrapper', 'SidebarWrapper', 'FooterWrapper'];
		for (const name of parts) expect(shown(part(name)), name).toBe(false);
		await page.viewport(1400, 800);
		for (const name of parts) expect(shown(part(name)), name).toBe(true);
		const wide = looks(part('PageLayoutRoot'));
		await rerender(all);
		expect(wide).toEqual(looks(part('PageLayoutRoot')));
	});

	it.each([600, 1100, 1400])('is mirrored in right-to-left text, %i pixels wide', async (width) => {
		await page.viewport(width, 800);
		for (const [shape, props] of Object.entries(layouts)) {
			const { container, unmount } = await draw(props);
			const boxes = () =>
				[...container.querySelectorAll('*')]
					.filter(shown)
					.map((element) => element.getBoundingClientRect());
			const leftToRight = boxes();
			document.documentElement.dir = 'rtl';
			const end = document.documentElement.clientWidth;
			expect(
				boxes().map(({ left, right }) => [left.toFixed(1), right.toFixed(1)]),
				shape
			).toEqual(
				leftToRight.map(({ left, right }) => [(end - right).toFixed(1), (end - left).toFixed(1)])
			);
			document.documentElement.removeAttribute('dir');
			await unmount();
		}
	});

	it("has its own spacing inside another's content", async () => {
		await page.viewport(600, 800);
		const { container } = await render(PageLayoutSpaces);
		const [outer, inner] = [container, page.getByTestId('inner').element()].map((from) => {
			const root = from.querySelector('.PageLayoutRoot')!;
			const look = (name: string) =>
				styleOf(
					[root, ...root.querySelectorAll(`.${name}`)].findLast(
						(element) => element.matches(`.${name}`) && element.closest('.PageLayoutRoot') === root
					)!
				);
			return [
				look('PageLayoutRoot').padding,
				look('Header').marginBottom,
				look('HeaderHorizontalDivider').marginLeft,
				look('PaneWrapper').marginTop
			];
		});
		expect(outer).toEqual(['16px', '16px', '-16px', '16px']);
		expect(inner).toEqual(['0px', '0px', '0px', '0px']);
		await page.viewport(1280, 800);
		const gaps = [...container.querySelectorAll('.PaneWrapper')].map(
			(pane) => styleOf(pane).marginLeft
		);
		expect(gaps).toEqual(['0px', '24px']);
	});

	it('takes over what the server drew, as it is', async () => {
		const warn = vi.spyOn(console, 'warn');
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		const drawn = looks(target);
		const app = hydrate(PageLayoutCases, { target, props: layouts.everything });
		flushSync();
		expect(warn).not.toHaveBeenCalled();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		expect(looks(target)).toEqual(drawn);
		expect(withSortedAttributes(asDrawn(target.innerHTML))).toBe(
			withSortedAttributes(asPorted(primerMarkup.everything))
		);
		await unmount(app);
		target.remove();
	});

	describe('a pane or sidebar', () => {
		const regionOf = (name: string) => {
			const element = document.querySelector(`.${name}`)!;
			return ['tabindex', 'role', 'aria-label', 'aria-labelledby'].map((attribute) =>
				element.getAttribute(attribute)
			);
		};
		const region = ['0', 'region', 'Beside', null];
		const none = [null, null, null, null];

		it.each(['Pane', 'Sidebar'])(
			'is a labelled region the keyboard reaches while it overflows: %s',
			async (name) => {
				const { rerender } = await render(PageLayoutLoading);
				await expect.poll(() => regionOf(name)).toEqual(none);
				await rerender({ height: 500 });
				await expect.poll(() => regionOf(name)).toEqual(region);
				await rerender({ height: 50 });
				await expect.poll(() => regionOf(name)).toEqual(none);
			}
		);

		it.each(['Pane', 'Sidebar'])(
			'notices what is added to it, grows, and is removed: %s',
			async (name) => {
				const { rerender } = await render(PageLayoutLoading, { more: [10] });
				await rerender({ more: [10, 400] });
				await expect.poll(() => regionOf(name)).toEqual(region);
				await rerender({ more: [10] });
				await expect.poll(() => regionOf(name)).toEqual(none);
			}
		);

		it.each(['Pane', 'Sidebar'])(
			'notices what is too wide, what grows once added, and text: %s',
			async (name) => {
				const { rerender, container } = await render(PageLayoutLoading, { width: '2000px' });
				await expect.poll(() => regionOf(name)).toEqual(region);
				await rerender({ width: 'auto', more: [10] });
				await expect.poll(() => regionOf(name)).toEqual(none);
				const added = container.querySelector<HTMLElement>(`.${name} > div:last-of-type`)!;
				expect(added.style.height).toBe('10px');
				added.style.height = '400px';
				await expect.poll(() => regionOf(name)).toEqual(region);
				added.style.height = '10px';
				await expect.poll(() => regionOf(name)).toEqual(none);
				await rerender({ text: 'text '.repeat(2000) });
				await expect.poll(() => regionOf(name)).toEqual(region);
			}
		);

		it('stops watching once it is gone', async () => {
			const { unmount } = await render(PageLayoutLoading);
			const sizes = vi.spyOn(ResizeObserver.prototype, 'disconnect');
			const children = vi.spyOn(MutationObserver.prototype, 'disconnect');
			await unmount();
			expect(sizes).toHaveBeenCalledTimes(2);
			expect(children).toHaveBeenCalledTimes(2);
		});

		it('takes the id of its label before the label', async () => {
			await render(PageLayoutLoading, { height: 500, labelledBy: 'title' });
			await expect.poll(() => regionOf('Pane')).toEqual(['0', 'region', null, 'title']);
			expect(regionOf('Sidebar')).toEqual(['0', 'region', null, 'title']);
		});

		it('warns that it needs a label once it overflows, if it has none', async () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const { rerender } = await draw({ content: {}, pane: {}, sidebar: {} });
			expect(warn).not.toHaveBeenCalled();
			await rerender({ pane: { class: 'low' }, sidebar: { class: 'low' } });
			await expect.poll(() => regionOf('Pane')).toEqual(['0', 'region', null, null]);
			await expect.poll(() => regionOf('Sidebar')).toEqual(['0', 'region', null, null]);
			for (const part of ['Pane', 'Sidebar'])
				expect(warn).toHaveBeenCalledWith(
					'Warning:',
					`The <PageLayout.${part}> has overflow and \`aria-label\` or \`aria-labelledby\` has not been set. Please provide \`aria-label\` or \`aria-labelledby\` to <PageLayout.${part}> in order to label this region.`
				);
			expect(warn).toHaveBeenCalledTimes(2);
		});
	});
});
