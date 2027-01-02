// A comparison of ActionBar with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { asDrawn, asPorted, bars, primerMarkup } from '../../testing/ActionBarMarkup.js';
import barStyles from '../../testing/ActionBarPrimer.css?raw';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import tooltipStyles from '../../testing/TooltipPrimer.css?raw';
import ActionBarCase from './ActionBarCase.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(() => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const withMenus = Object.keys(bars).filter((shape) => primerMarkup[shape].menus);
const menus = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')];

/** Draws a bar, and waits until its items are in the menu that go there. */
async function draw(shape: string) {
	const { own, items, width } = bars[shape];
	const { container } = await render(ActionBarCase, { own, items, width });
	const wanted = primerMarkup[shape].bar.match(/ data-overflowing=/g) ?? [];
	await expect
		.poll(() => container.querySelectorAll('[data-overflowing]').length)
		.toBe(wanted.length);
	const box = container.firstElementChild as HTMLElement;
	box.style.position = 'relative';
	return box;
}

/** Opens the menus that a case is about, one from the other. */
async function openMenus(shape: string) {
	const nameOf = (element: HTMLElement) =>
		document.getElementById(element.getAttribute('aria-labelledby') ?? '')?.textContent;
	for (const [index, name] of bars[shape].click!.entries()) {
		[...document.querySelectorAll<HTMLElement>('button, [role="menuitem"]')]
			.filter((element) => element.checkVisibility({ visibilityProperty: true }))
			.find((element) => nameOf(element) === name)!
			.click();
		await expect.poll(() => menus().length).toBe(index + 1);
	}
	return menus();
}

const pseudos = [undefined, '::before', '::after'];

// Svelte gives an animation a name of its own. The port's text is at the start of an item in the menu, which is
// the left here, and the menu has its place.
const isLeftOut = (name: string) =>
	/^(animation-name|text-align|--(top|right|bottom|left))$/.test(name);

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

const elements = (root: ParentNode) => [...root.querySelectorAll('*:not(svg *)')];

/** Draws Primer's markup in a box of this width, with its styles. */
function drawPrimer(html: string, width: string) {
	add('style', document.head).textContent =
		`${buttonStyles} ${tooltipStyles} ${listStyles} ${barStyles}`;
	const theirs = add('div');
	Object.assign(theirs.style, { width, position: 'relative' });
	theirs.innerHTML = html;
	return theirs;
}

function settle() {
	for (const animation of document.getAnimations())
		if (animation.timeline instanceof DocumentTimeline) animation.finish();
}

describe("ActionBar, beside Primer's", () => {
	it.each(Object.keys(bars))("draws Primer's markup: %s", async (shape) => {
		const container = await draw(shape);
		expect(asDrawn(container.innerHTML)).toBe(asPorted(primerMarkup[shape].bar));
	});

	it.each(withMenus)("draws Primer's menus: %s", async (shape) => {
		await draw(shape);
		const drawn = await openMenus(shape);
		expect(drawn.map(({ outerHTML }) => asDrawn(outerHTML))).toEqual(
			primerMarkup[shape].menus!.map(asPorted)
		);
	});

	it.each(Object.keys(bars))('looks like it: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].bar, port.style.width);
		settle();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each(withMenus)('has menus that look like its: %s', async (shape) => {
		await draw(shape);
		const ports = (await openMenus(shape)).map((list) => list.parentElement!);
		(document.activeElement as HTMLElement).blur();
		for (const [index, port] of ports.entries()) {
			const primer = drawPrimer(primerMarkup[shape].menus![index], getComputedStyle(port).width);
			settle();
			const [its, theirs] = [port, primer].map(elements);
			expect(its.length).toBe(theirs.length);
			expect(its.flatMap((element, at) => differing(element, theirs[at]))).toEqual([]);
		}
	});
});
