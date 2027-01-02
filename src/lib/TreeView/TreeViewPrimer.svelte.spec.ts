// A comparison of TreeView with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	trees,
	withItemsBeside
} from '../../testing/TreeViewMarkup.js';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import treeStyles from '../../testing/TreeViewPrimer.css?raw';
import TreeViewCase from './TreeViewCase.test.svelte';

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
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

async function draw(shape: string) {
	const target = add('div');
	target.style.width = '320px';
	await render(TreeViewCase, { target, props: trees[shape] });
	return target.querySelector<HTMLElement>('[role="tree"]')!;
}

// The parts of a tree whose stylesheets are its own.
const parts = [
	'Item',
	'ItemContainer',
	'ItemToggle',
	'ItemLeadingAction',
	'ItemContent',
	'ItemContentText',
	'ItemVisual',
	'DirectoryIcon',
	'ItemTrailingAction',
	'ItemLevelLine'
].map((name) => `.TreeView${name}, [class*="prc-TreeView-TreeView${name}-"]`);

const partsOf = (tree: Element) =>
	[
		...parts,
		'[role="group"]',
		'[data-component$="Button"]',
		'[data-component$="Button"] *:not(svg *)'
	].flatMap((part) => [...tree.querySelectorAll(part)]);

const pseudos = [undefined, '::before', '::after'];

// The port's row is as wide before its text as the lines in it, which don't shrink, and not by its level. The
// built stylesheet writes what is calculated without spaces.
const isLeftOut = (name: string) =>
	/^(--(level|spacer-width|leading-action-width)|flex-shrink)$/.test(name);

/** The styles and the places of `port` that `primer` has otherwise. */
function differing(port: Element, primer: Element, [its, theirs]: [DOMRect, DOMRect]) {
	const styles = pseudos.flatMap((pseudo) => {
		const [drawn, primers] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...drawn]
			.filter((name) => !isLeftOut(name))
			.map((name) =>
				[name, drawn, primers].map((of) =>
					typeof of === 'string' ? of : of.getPropertyValue(name)
				)
			)
			.filter(([, value, primers]) => value !== primers)
			.map(
				([name, ...values]) => `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`
			);
	});
	const place = (element: Element, tree: DOMRect) => {
		const { x, y, width, height } = element.getBoundingClientRect();
		return [x - tree.x, y - tree.y, width, height]
			.map((value) => Math.round(value * 10) / 10)
			.join(' ');
	};
	const places = [place(port, its), place(primer, theirs)];
	return places[0] === places[1]
		? styles
		: [`${port.className} at ${places.join(', not ')}`, ...styles];
}

const frames = async (count: number) => {
	for (let at = 0; at < count; at++) await new Promise(requestAnimationFrame);
};

describe("TreeView, beside Primer's", () => {
	it.each(Object.keys(trees))("draws Primer's markup: %s", async (shape) => {
		const drawn = asDrawn((await draw(shape)).outerHTML);
		expect(drawn).toBe(asPorted(primerMarkup[shape]));
	});

	it.each(Object.keys(trees))('looks like it: %s', async (shape) => {
		const port = await draw(shape);
		add('style', document.head).textContent = `${buttonStyles} ${treeStyles}`;
		const theirs = add('div');
		theirs.style.width = '320px';
		theirs.innerHTML = withItemsBeside(primerMarkup[shape]);
		const primer = theirs.firstElementChild!;
		// What is drawn once it is in sight has its own size after that.
		await frames(2);
		const [its, primers] = [port, primer].map(partsOf);
		expect(its.length).toBeGreaterThan(3);
		expect(its.length).toBe(primers.length);
		const places: [DOMRect, DOMRect] = [
			port.getBoundingClientRect(),
			primer.getBoundingClientRect()
		];
		expect([
			...differing(port, primer, places),
			...its.flatMap((element, index) => differing(element, primers[index], places))
		]).toEqual([]);
	});
});
