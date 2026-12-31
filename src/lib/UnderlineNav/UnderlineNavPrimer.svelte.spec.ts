// A comparison of UnderlineNav with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import { asDrawn, asPorted, navs, primerMarkup } from '../../testing/UnderlineNavMarkup.js';
import navStyles from '../../testing/UnderlineNavPrimer.css?raw';
import UnderlineNavCase from './UnderlineNavCase.test.svelte';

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

const withMenu = Object.keys(navs).filter((shape) => primerMarkup[shape].menu);

/** Draws a navigation, and waits until its items are in the menu that go there. */
async function draw(shape: string) {
	const { container } = await render(UnderlineNavCase, navs[shape]);
	const wanted = primerMarkup[shape].nav.match(/<li class="[^"]*" aria-hidden="true"/g) ?? [];
	await expect
		.poll(() => container.querySelectorAll('li[aria-hidden="true"]:not([role])').length)
		.toBe(wanted.length);
	const box = container.firstElementChild as HTMLElement;
	box.style.position = 'relative';
	return box;
}

const menu = () => document.querySelector<HTMLElement>('[role="menu"]');

async function openMenu(container: HTMLElement) {
	container.querySelector<HTMLElement>('[data-component="overflow-menu-button"]')!.click();
	await expect.poll(menu).not.toBeNull();
	return menu()!;
}

const pseudos = [undefined, '::before', '::after'];

// Primer's copy of a label in bold is a ::before, and Svelte gives an animation a name of its own. The
// port's text is at the start of an item in the menu, which is the left here, and the menu has its place.
const isLeftOut = (element: Element, pseudo: string | undefined, name: string) =>
	/^(animation-name|text-align|--(top|right|bottom|left))$/.test(name) ||
	(pseudo === '::before' && element.matches('.UnderlineItem > [data-component="text"]'));

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...its]
			.filter((name) => !isLeftOut(port, pseudo, name))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

const elements = (root: ParentNode) => [...root.querySelectorAll('*:not(svg *, .BoldCopy)')];

/** Draws Primer's markup in a box of this width, with its styles. */
function drawPrimer(html: string, width: string) {
	add('style', document.head).textContent = `${buttonStyles} ${listStyles} ${navStyles}`;
	const theirs = add('div');
	Object.assign(theirs.style, { width, position: 'relative' });
	theirs.innerHTML = html;
	return theirs;
}

function settle() {
	for (const animation of document.getAnimations()) {
		// A counter that is loading fades in and out for as long as it is there.
		if (animation.effect?.getComputedTiming().iterations === Infinity) animation.cancel();
		else if (animation.timeline instanceof DocumentTimeline) animation.finish();
	}
}

describe("UnderlineNav, beside Primer's", () => {
	it.each(Object.keys(navs))("draws Primer's markup: %s", async (shape) => {
		const container = await draw(shape);
		expect(asDrawn(container.innerHTML)).toBe(asPorted(primerMarkup[shape].nav));
	});

	it.each(withMenu)("draws Primer's menu: %s", async (shape) => {
		const drawn = await openMenu(await draw(shape));
		expect(asDrawn(drawn.outerHTML)).toBe(asPorted(primerMarkup[shape].menu!));
	});

	it.each(Object.keys(navs))('looks like it: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
		settle();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each(withMenu)('has a menu that looks like it: %s', async (shape) => {
		const list = await openMenu(await draw(shape));
		const port = list.parentElement!;
		const primer = drawPrimer(primerMarkup[shape].menu!, getComputedStyle(port).width);
		settle();
		(document.activeElement as HTMLElement).blur();
		const [its, theirs] = [port, primer].map(elements);
		expect(its.length).toBe(theirs.length);
		expect(its.flatMap((element, index) => differing(element, theirs[index]))).toEqual([]);
	});

	it.each(['counters', 'the current item in the menu'])(
		'looks like it while it is hovered: %s',
		async (shape) => {
			const port = await draw(shape);
			const primer = drawPrimer(primerMarkup[shape].nav, port.style.width);
			const [its, theirs] = [port, primer].map((root) =>
				[...root.querySelectorAll('li > a, button')].filter((item) =>
					item.checkVisibility({ visibilityProperty: true })
				)
			);
			expect(its.length).toBe(theirs.length);
			for (const [index, item] of its.entries()) {
				const looks = [];
				for (const [hovered, root] of [
					[item, port],
					[theirs[index], primer]
				]) {
					// Found by this, as Primer's has its label in its name twice for the tests.
					hovered.setAttribute('data-testid', 'hovered');
					await userEvent.hover(hovered);
					hovered.removeAttribute('data-testid');
					settle();
					looks.push(
						elements(root).map((element) => {
							const style = getComputedStyle(element);
							return [
								'color',
								'background-color',
								'box-shadow',
								'text-decoration',
								'transition-property',
								'transition-duration'
							].map((name) => style.getPropertyValue(name));
						})
					);
				}
				expect(looks[0], `item ${index}`).toEqual(looks[1]);
			}
		}
	);

	it.each<[string, boolean]>([
		['keyboard', true],
		// Safari doesn't focus a link that is clicked.
		...(server.browser === 'chromium' ? [['mouse', false] as [string, boolean]] : [])
	])('looks like it with the focus from the %s', async (_name, isVisible) => {
		const port = await draw('counters');
		const primer = drawPrimer(primerMarkup.counters.nav, port.style.width);
		const looks = [];
		for (const root of [port, primer]) {
			const item = root.querySelector<HTMLElement>('li > a')!;
			if (isVisible) {
				await userEvent.keyboard('{F8}');
				item.focus();
			} else {
				item.setAttribute('data-testid', 'clicked');
				await userEvent.click(item);
				item.removeAttribute('data-testid');
			}
			expect(document.activeElement).toBe(item);
			expect(item.matches(':focus-visible')).toBe(isVisible);
			const { outline, boxShadow } = getComputedStyle(item);
			expect(boxShadow !== 'none').toBe(isVisible);
			looks.push([outline, boxShadow]);
		}
		expect(looks[0]).toEqual(looks[1]);
	});
});
