// A comparison of ActionList with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { asDrawn, asPorted, lists, primerMarkup } from '../../testing/ActionListMarkup.js';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import tooltipStyles from '../../testing/TooltipPrimer.css?raw';
import ActionListCase from './ActionListCase.test.svelte';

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

// What the port has otherwise: Primer's items that are buttons have the browser's own font.
const mended = `[class*='-ActionListContent-'] { font-family: inherit; }`;

const pseudos = [undefined, '::before', '::after'];

// An animation has the name Primer's CSS modules give it, and a spinner's is where the clock has it. The
// port's text is at the start of an item, which is the left here.
const isLeftOut = (name: string) => /^(animation-|transform$|text-align$)/.test(name);

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...its]
			.filter((name) => !isLeftOut(name))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

// An action's tooltip has tests of its own.
const elements = (root: ParentNode) => [
	...root.querySelectorAll('*:not(svg *, [data-component="Tooltip"])')
];

/** Draws a list beside Primer's, each in a box of the same width. */
async function drawBoth(shape: string, width = '300px') {
	add('style', document.head).textContent =
		`* { box-sizing: border-box; } ${buttonStyles} ${tooltipStyles} ${listStyles} ${mended}`;
	const { container } = await render(ActionListCase, lists[shape]);
	const theirs = add('div');
	theirs.innerHTML = primerMarkup[shape];
	for (const box of [container, theirs]) Object.assign(box.style, { width, position: 'relative' });
	return [container, theirs] as const;
}

function settle() {
	for (const animation of document.getAnimations())
		if (animation.effect!.getComputedTiming().iterations !== Infinity) animation.finish();
}

describe("ActionList, beside Primer's", () => {
	it.each(Object.entries(lists))("draws Primer's markup: %s", async (shape, drawn) => {
		const { container } = await render(ActionListCase, drawn);
		expect(asDrawn(container.innerHTML)).toBe(asPorted(primerMarkup[shape]));
	});

	it.each(Object.keys(lists))('looks like it: %s', async (shape) => {
		const [port, primer] = await drawBoth(shape);
		settle();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		// Primer's loading button is in divs, which are the port's spans.
		const found = its.flatMap((element, index) =>
			element.localName === theirs[index].localName ? differing(element, theirs[index]) : []
		);
		expect(found).toEqual([]);
	});

	it.each([
		'states',
		'single with states',
		'multiple',
		'links',
		'actions',
		'dividers',
		'inactive danger'
	])('looks like it while it is hovered: %s', async (shape) => {
		const [port, primer] = await drawBoth(shape);
		const [its, theirs] = [port, primer].map((root) => [
			...root.querySelectorAll('[data-component="ActionList.Item"]')
		]);
		const looks = async (item: Element, root: Element) => {
			await userEvent.hover(item, { position: { x: 4, y: 4 } });
			settle();
			return elements(root).map((element) =>
				pseudos.map((pseudo) => {
					const style = getComputedStyle(element, pseudo);
					// Primer hides the second of its two lines by a description, which the port has one of.
					if (pseudo && style.content === 'none') return [];
					return [
						'color',
						'background-color',
						'box-shadow',
						'outline',
						'cursor',
						'visibility',
						'font-weight'
					].map((name) => style.getPropertyValue(name));
				})
			);
		};
		for (const [index, item] of its.entries())
			expect(await looks(item, port), `item ${index}`).toEqual(await looks(theirs[index], primer));
	});
});
