// A comparison of Breadcrumbs with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import { asDrawn, asPorted, primerMarkup, trails } from '../../testing/BreadcrumbsMarkup.js';
import breadcrumbsStyles from '../../testing/BreadcrumbsPrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import BreadcrumbsCase from './BreadcrumbsCase.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

const [width, height] = [window.innerWidth, window.innerHeight];

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(async () => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	await page.viewport(width, height);
});

const withMenu = Object.keys(trails).filter((shape) => primerMarkup[shape].menu);

const shown = (root: ParentNode) =>
	[...root.querySelectorAll<HTMLElement>('ol > li')]
		.filter((item) => item.checkVisibility({ visibilityProperty: true }))
		.map((item) => item.querySelector('a, button')!.getAttribute('href') ?? '…');

/** Draws breadcrumbs, and waits until their crumbs are in the menu that go there. */
async function draw(shape: string) {
	const { container } = await render(BreadcrumbsCase, trails[shape]);
	const primer = parse(primerMarkup[shape].nav);
	const wanted = [...primer.querySelectorAll('ol > li:not([data-collapsed], [hidden])')].map(
		(item) => item.querySelector('a, button')!.getAttribute('href') ?? '…'
	);
	await expect.poll(() => shown(container)).toEqual(wanted);
	return container.firstElementChild as HTMLElement;
}

function parse(html: string) {
	const box = document.createElement('div');
	box.innerHTML = html;
	return box;
}

/** What is seen of breadcrumbs, as each side has other things on the page that aren't. */
function seen(html: string) {
	const box = parse(html);
	for (const element of box.querySelectorAll(hidden)) element.remove();
	return box.innerHTML;
}

async function openMenu(box: HTMLElement) {
	box.querySelector<HTMLElement>('[data-overflow-menu] button')!.click();
	await expect.poll(() => box.querySelector('.MenuOverlay')).not.toBeNull();
	return box.querySelector<HTMLElement>('.MenuOverlay')!;
}

const pseudos = [undefined, '::before', '::after'];

/**
 * Styles that differ on purpose. Svelte gives an animation a name of its own, the port's text is at the start
 * of an item in a list, which is the left here, and its list scrolls. One that wraps is a flex container, for
 * which the places of its links are compared.
 */
const isLeftOut = (element: Element, name: string) =>
	/^(animation-name|text-align)$/.test(name) ||
	// Primer's button in a list has the browser's font.
	(name === 'font-family' && element.closest('button[data-component="Link"]') !== null) ||
	(element.matches('.MenuOverlay') && /^(overflow|max-height|max-block-size)/.test(name)) ||
	(element.matches('[data-overflow="wrap"] :is(.BreadcrumbsList, .ItemWrapper)') &&
		/^(display|flex-wrap|font-size|(min-)?(height|width|block-size|inline-size)|(transform|perspective)-origin)$/.test(
			name
		));

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...its]
			.filter((name) => !isLeftOut(port, name))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

const hidden = 'li[data-collapsed], li[hidden], .ItemWrapper > .ItemSeparator';
// It has a comparison of its own.
const tooltip = '[data-component="Tooltip"]';

/** Whether an element is seen, as each side has other things on the page that aren't. */
const isSeen = (element: Element) => !element.closest(`${hidden}, ${tooltip}`);
const elements = (root: ParentNode) => [...root.querySelectorAll('*:not(svg *)')].filter(isSeen);

/** Draws Primer's markup in a box of this width, with its styles. */
function drawPrimer(html: string, width: string) {
	add('style', document.head).textContent = `${buttonStyles} ${listStyles} ${breadcrumbsStyles}`;
	const theirs = add('div');
	Object.assign(theirs.style, { width, position: 'relative' });
	theirs.innerHTML = html;
	return theirs;
}

function settle() {
	for (const animation of document.getAnimations()) animation.finish();
}

describe("Breadcrumbs, beside Primer's", () => {
	it.each(Object.keys(trails))("draws Primer's crumbs: %s", async (shape) => {
		const box = await draw(shape);
		expect(asDrawn(seen(box.innerHTML))).toBe(seen(asPorted(primerMarkup[shape].nav)));
	});

	it.each(withMenu)("draws Primer's list: %s", async (shape) => {
		const menu = await openMenu(await draw(shape));
		// Primer's is after something, as a button's outermost div is another element here.
		expect(asDrawn(`-${menu.outerHTML.replace(/ style="[^"]*"/, '')}`)).toBe(
			asPorted(`-${primerMarkup[shape].menu!}`)
		);
	});

	it.each(Object.keys(trails))('looks like it: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
		settle();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each(Object.keys(trails))('has its crumbs in the same places: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
		const [its, theirs] = [port, primer].map((root) => {
			const from = root.getBoundingClientRect();
			return [...root.querySelectorAll('nav, ol, a, button')].filter(isSeen).map((element) => {
				const { x, y, width, height } = element.getBoundingClientRect();
				return [x - from.x, y - from.y, width, height].map(
					(length) => Math.round(length * 10) / 10
				);
			});
		});
		expect(its).toEqual(theirs);
	});

	it('hides the crumbs in its menu as it does', async () => {
		const port = await draw('a menu for all but one');
		const primer = drawPrimer(primerMarkup['a menu for all but one'].nav, port.style.width);
		const [its, theirs] = [port, primer].map((root) =>
			[...root.querySelectorAll('li[data-collapsed]')].at(-1)!
		);
		expect(differing(its, theirs)).toEqual([]);
	});

	it.each([
		[300, 'a menu for none'],
		[700, 'a menu for none'],
		[300, 'a menu for more'],
		[700, 'a menu for more'],
		[300, 'a menu after the root for more']
	])('looks like it before it is hydrated, on a page %i wide: %s', async (width, shape) => {
		await page.viewport(width, 600);
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
		// All at once, as the port fits itself to a width only as it is reported.
		const [its, theirs] = [port, primer].map((root) => {
			root.style.width = `${width}px`;
			root.querySelector('nav')!.removeAttribute('data-hydrated');
			const items = [...root.querySelectorAll('ol > li')].filter((item) =>
				item.checkVisibility({ visibilityProperty: true })
			);
			return [root.querySelector('ol')!, ...items];
		});
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each(withMenu)('has a list that looks like it: %s', async (shape) => {
		const port = await openMenu(await draw(shape));
		const primer = drawPrimer(primerMarkup[shape].nav, trails[shape].width + 'px');
		primer.querySelector('[data-overflow-menu] > div')!.innerHTML += primerMarkup[shape].menu!;
		settle();
		(document.activeElement as HTMLElement).blur();
		const theirs = primer.querySelector('[class*="MenuOverlay"]')!;
		const pairs = [port, ...elements(port)].map((element, index) => [
			element,
			[theirs, ...elements(theirs)][index]
		]);
		expect(pairs.length).toBe(elements(theirs).length + 1);
		expect(pairs.flatMap(([its, other]) => differing(its, other))).toEqual([]);
	});

	it.each(['plain', 'spacious', 'a menu for more'])(
		'looks like it while it is hovered: %s',
		async (shape) => {
			const port = await draw(shape);
			const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
			const [its, theirs] = [port, primer].map((root) =>
				[...root.querySelectorAll('li a, li button')].filter((item) =>
					item.checkVisibility({ visibilityProperty: true })
				)
			);
			expect(its.length).toBe(theirs.length);
			for (const [index, item] of its.entries()) {
				const looks = [];
				for (const hovered of [item, theirs[index]]) {
					hovered.setAttribute('data-testid', 'hovered');
					await userEvent.hover(hovered);
					hovered.removeAttribute('data-testid');
					settle();
					const style = getComputedStyle(hovered);
					looks.push([style.color, style.backgroundColor, style.textDecoration]);
				}
				expect(looks[0], `item ${index}`).toEqual(looks[1]);
			}
		}
	);

	it.each(['plain', 'spacious'])('looks like it with the focus: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
		await userEvent.keyboard('{F8}');
		const looks = [];
		for (const root of [port, primer]) {
			const item = root.querySelector<HTMLElement>('li > a')!;
			item.focus();
			expect(item.matches(':focus-visible')).toBe(true);
			// Which has no underline while it has the focus.
			item.setAttribute('data-testid', 'hovered');
			await userEvent.hover(item);
			item.removeAttribute('data-testid');
			const { borderRadius, boxShadow, outline, outlineOffset, textDecoration } =
				getComputedStyle(item);
			looks.push([borderRadius, boxShadow, outline, outlineOffset, textDecoration]);
		}
		expect(looks[0]).toEqual(looks[1]);
		expect(looks[0][2]).toMatch(/^2px solid /);
	});
});
