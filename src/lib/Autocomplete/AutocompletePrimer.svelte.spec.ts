// A comparison of Autocomplete with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asDrawnField,
	asPorted,
	asPortedField,
	autocompletes,
	primerMarkup
} from '../../testing/AutocompleteMarkup.js';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import autocompleteStyles from '../../testing/AutocompletePrimer.css?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import overlayStyles from '../../testing/OverlayPrimer.css?raw';
import inputStyles from '../../testing/TextInputPrimer.css?raw';
import AutocompleteCase from './AutocompleteCase.test.svelte';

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

const field = () => document.querySelector<HTMLElement>('[data-component="TextInput"]')!;

async function draw(shape: string) {
	await render(AutocompleteCase, autocompletes[shape]);
	return field();
}

/** Opens the menu of a case as Primer's was opened, and returns what opened. */
async function open(shape: string) {
	const { key = 't', isAlone } = autocompletes[shape];
	field().querySelector('input')!.focus();
	await userEvent.keyboard(key.length > 1 ? `{${key}}` : key);
	const opened = () =>
		document.querySelector<HTMLElement>(
			isAlone ? '#word-menu' : '[data-component="Autocomplete.Overlay"]'
		)!;
	const at = () => field().querySelector('input')!.hasAttribute('aria-activedescendant');
	await expect.poll(at).toBe(primerMarkup[shape].open.includes('aria-activedescendant'));
	return opened();
}

const pseudos = [undefined, '::before', '::after'];

// Svelte gives an animation a name of its own, and a spinner's turns start by the clock. The port's text is at the start of an item, which is the left here,
// and what opens has its place.
const isLeftOut = (name: string) =>
	/^(animation-(name|delay)|text-align|--(top|right|bottom|left)|top|left|right|bottom|inset.*)$/.test(
		name
	);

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

const elements = (root: Element) => [root, ...root.querySelectorAll('*:not(svg *)')];

function settle() {
	for (const animation of document.getAnimations()) {
		if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
		// A spinner's turns have no end.
		else animation.cancel();
	}
}

describe("Autocomplete, beside Primer's", () => {
	it.each(Object.keys(autocompletes))("draws Primer's markup: %s", async (shape) => {
		const primers = primerMarkup[shape];
		const closed = (await draw(shape)).outerHTML;
		expect(asDrawnField(closed)).toBe(asPortedField(primers.closed, false));
		const menu = await open(shape);
		const hasList = primers.menu.includes('role="listbox"');
		expect(asDrawnField(field().outerHTML)).toBe(asPortedField(primers.open, hasList));
		expect(asDrawn(menu.outerHTML)).toBe(asPorted(primers.menu));
	});

	it.each(Object.keys(autocompletes))('looks like it: %s', async (shape) => {
		await draw(shape);
		const port = await open(shape);
		add('style', document.head).textContent =
			`${buttonStyles} ${inputStyles} ${listStyles} ${overlayStyles} ${autocompleteStyles}`;
		const theirs = add('div');
		Object.assign(theirs.style, { width: `${port.parentElement!.clientWidth}px` });
		theirs.innerHTML = primerMarkup[shape].menu;
		settle();
		const [its, primers] = [port, theirs.firstElementChild!].map(elements);
		expect(its.length).toBe(primers.length);
		expect(its.flatMap((element, index) => differing(element, primers[index]))).toEqual([]);
	});
});
