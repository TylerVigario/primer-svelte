// A comparison of NavList with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { tick } from 'svelte';
import { userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import { asDrawn, asPorted, buttonOf, navs, primerMarkup } from '../../testing/NavListMarkup.js';
import navStyles from '../../testing/NavListPrimer.css?raw';
import tooltipStyles from '../../testing/TooltipPrimer.css?raw';
import NavListCase from './NavListCase.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
});

afterEach(() => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

// What the port has otherwise: Primer's items that are buttons have the browser's own font, and one that is
// closed around the current item has no outline for Windows' high contrast mode.
const mended = `[class*='-ActionListContent-'] { font-family: inherit; }
	[data-active='true'] > [class*='-ActionListContent-'][aria-expanded='false'] { outline: 2px solid transparent; }`;

const pseudos = [undefined, '::before', '::after'];

// The port's text is at the start of an item, which is the left here.
const isLeftOut = (name: string) => name === 'text-align' || name === '--subitem-depth';

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		if (its.display === 'none' && theirs.display === 'none') return [];
		return [...its]
			.filter((name) => !isLeftOut(name))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

// A tooltip has tests of its own.
const elements = (root: ParentNode) => [
	...root.querySelectorAll('*:not(svg *, [data-component="Tooltip"])')
];

async function draw(shape: string) {
	const { container } = await render(NavListCase, navs[shape]);
	for (const text of navs[shape].clicks ?? []) {
		buttonOf(container, text).click();
		await tick();
	}
	(document.activeElement as HTMLElement).blur();
	return container;
}

/** Draws a navigation beside Primer's, each in a box of the same width. */
async function drawBoth(shape: string, width = '300px') {
	add('style', document.head).textContent =
		`* { box-sizing: border-box; } ${buttonStyles} ${tooltipStyles} ${listStyles} ${navStyles} ${mended}`;
	const container = await draw(shape);
	const theirs = add('div');
	theirs.innerHTML = primerMarkup[shape];
	for (const box of [container, theirs]) Object.assign(box.style, { width, position: 'relative' });
	return [container, theirs] as const;
}

function settle() {
	for (const animation of document.getAnimations()) animation.finish();
}

describe("NavList, beside Primer's", () => {
	it.each(Object.keys(navs))("draws Primer's markup: %s", async (shape) => {
		const container = await draw(shape);
		expect(asDrawn(container.innerHTML)).toBe(asPorted(primerMarkup[shape]));
	});

	it.each(Object.keys(navs))('looks like it: %s', async (shape) => {
		const [port, primer] = await drawBoth(shape);
		settle();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each([
		'current',
		'states',
		'closed around its current item',
		'parts of a section',
		'four levels',
		'headings of groups'
	])('looks like it while it is hovered: %s', async (shape) => {
		const [port, primer] = await drawBoth(shape);
		const [its, theirs] = [port, primer].map((root) =>
			[...root.querySelectorAll('[data-component="NavList.Item"], h3 > a')].filter((item) =>
				item.checkVisibility()
			)
		);
		const looks = async (item: Element, root: Element) => {
			await userEvent.hover(item, { position: { x: 4, y: 4 } });
			settle();
			return elements(root).map((element) =>
				pseudos.map((pseudo) => {
					const style = getComputedStyle(element, pseudo);
					return [
						'color',
						'background-color',
						'box-shadow',
						'outline',
						'cursor',
						'visibility',
						'text-decoration'
					].map((name) => style.getPropertyValue(name));
				})
			);
		};
		for (const [index, item] of its.entries())
			expect(await looks(item, port), `item ${index}`).toEqual(await looks(theirs[index], primer));
	});
});
