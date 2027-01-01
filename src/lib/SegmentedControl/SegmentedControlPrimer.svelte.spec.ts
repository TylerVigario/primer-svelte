// A comparison of SegmentedControl with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import listStyles from '../../testing/ActionListPrimer.css?raw';
import {
	asDrawn as asDrawnMenu,
	asPorted as asPortedMenu
} from '../../testing/ActionMenuMarkup.js';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import { asDrawn, asPorted, controls, primerMarkup } from '../../testing/SegmentedControlMarkup.js';
import controlStyles from '../../testing/SegmentedControlPrimer.css?raw';
import SegmentedControlCase from './SegmentedControlCase.test.svelte';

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

async function setWidth(width: number) {
	await page.viewport(width, 600);
	await expect.poll(() => window.innerWidth).toBe(width);
}

async function draw(shape: string) {
	const { container } = await render(SegmentedControlCase, controls[shape]);
	return container;
}

/** Draws Primer's markup with its styles, as the port has it. */
function drawPrimer(shape: string) {
	add('style', document.head).textContent = `${buttonStyles} ${listStyles} ${controlStyles}`;
	const theirs = add('div');
	theirs.innerHTML = primerMarkup[shape].control;
	const menu = theirs.querySelector('[class*="DropdownContainer"]');
	if (menu) theirs.querySelector('ul')!.after(menu);
	// Which has room beside the icon in the port only where there is a label.
	for (const text of [...theirs.querySelectorAll('.segmentedControl-text')].filter(isTextHidden))
		(text.previousElementSibling as HTMLElement).style.marginRight = '0';
	return theirs;
}

function settle() {
	for (const animation of document.getAnimations()) {
		if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
	}
}

const pseudos = [undefined, '::before', '::after'];

/** Whether the labels are hidden, which the port does another way. */
const isTextHidden = (primer: Element) =>
	primer.matches('.segmentedControl-text') && getComputedStyle(primer).display === 'none';

/**
 * Styles that differ on purpose: Svelte gives an animation a name of its own, the port has more properties of
 * its own, and a selected segment has an outline for forced colors in the subtle variant. A button's border is
 * of no width in either.
 */
const isLeftOut = (port: Element, name: string) =>
	name === 'animation-name' ||
	name.startsWith('--segmented-control-') ||
	(/^border-[a-z-]+-(style|color)$/.test(name) && port.matches('.Button')) ||
	(/^outline-(style|width|offset|color)$/.test(name) &&
		port.matches('[aria-pressed="true"] > .Content'));

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const isCopy = pseudo === '::after' && port.matches('.Text');
		const its = isCopy
			? getComputedStyle(port.querySelector('.BoldCopy')!)
			: getComputedStyle(port, pseudo);
		const theirs = getComputedStyle(primer, pseudo);
		return [...its]
			.filter((name) => !isLeftOut(port, name) && !(isCopy && /^(content|box-sizing)$/.test(name)))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.className} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

// What has a comparison of its own.
const others = [
	...['svg *', '.BoldCopy', '[data-component="Tooltip"]', '.DropdownContainer *'],
	...['[class*="-DropdownContainer"] *', '[class*="ActionItem"]:has([data-loading="true"]) *']
];
const elements = (root: ParentNode) => [...root.querySelectorAll(`*:not(${others.join()})`)];

/** Each element of the port's with Primer's, but for the labels that are hidden. */
function pairs(port: ParentNode, primer: ParentNode) {
	const [its, theirs] = [port, primer].map(elements);
	expect(its.length).toBe(theirs.length);
	return its
		.map((element, index) => [element, theirs[index]] as const)
		.filter(([, theirs]) => !isTextHidden(theirs));
}

/**
 * A menu without its action, whose item Primer's draws in another way, without the letters of its items, and
 * without the id of its name, which is of the button here.
 */
function withoutOwn(html: string) {
	const box = document.createElement('div');
	box.innerHTML = html;
	for (const item of box.querySelectorAll('[role^="menuitem"]'))
		item.removeAttribute('aria-keyshortcuts');
	box.querySelector('[role="menu"]')!.removeAttribute('aria-labelledby');
	box.querySelector('[role="menuitem"]')?.closest('li')!.remove();
	return box.innerHTML;
}

const withMenu = Object.keys(controls).filter((shape) => primerMarkup[shape].menu);
const menu = () => document.querySelector<HTMLElement>('[data-component="ActionMenu.Overlay"]');

// Those that are of a width everywhere are the same everywhere.
const widths = { narrow: 500, regular: 1000, wide: 1500 };
const each = Object.entries(widths).flatMap(([range, width]) =>
	Object.keys(controls)
		.filter((shape) => {
			const { variant, fullWidth } = controls[shape].own ?? {};
			return range === 'narrow' || typeof (variant ?? fullWidth) === 'object';
		})
		.map((shape) => [range, shape, width] as const)
);

// Primer's has the line beside the selected segment too on a wide page, where a regular one is subtle.
const isLineBesideSelected = (range: string, shape: string, difference: string) =>
	range === 'wide' &&
	['subtle when regular', 'a menu with a disabled action'].includes(shape) &&
	/^Item \S+ ::after background-color/.test(difference);

describe("SegmentedControl, beside Primer's", () => {
	it.each(Object.keys(controls))("draws Primer's markup: %s", async (shape) => {
		const drawn = await draw(shape);
		expect(asDrawn(drawn.innerHTML)).toBe(asPorted(primerMarkup[shape].control));
	});

	it.each(withMenu)("draws Primer's menu: %s", async (shape) => {
		const drawn = await draw(shape);
		drawn.querySelector<HTMLElement>('.DropdownContainer button')!.click();
		await expect.poll(menu).not.toBeNull();
		await expect.poll(() => menu()!.dataset.focusTrap).toBe('active');
		expect(asDrawnMenu(withoutOwn(menu()!.outerHTML))).toBe(
			asPortedMenu(withoutOwn(primerMarkup[shape].menu!))
		);
	});

	it.each(each)('looks like it on a %s page: %s', async (range, shape, width) => {
		await setWidth(width);
		const [port, primer] = [await draw(shape), drawPrimer(shape)];
		settle();
		const both = pairs(port, primer);
		expect(
			both
				.flatMap(([its, theirs]) => differing(its, theirs))
				.filter((difference) => !isLineBesideSelected(range, shape, difference))
		).toEqual([]);

		const place = (root: Element, element: Element) => {
			const from = root.getBoundingClientRect();
			const { x, y, width, height } = element.getBoundingClientRect();
			return [x - from.x, y - from.y, width, height].map((length) => Math.round(length * 10) / 10);
		};
		for (const [its, theirs] of both.filter(([its]) => its.checkVisibility()))
			expect(place(port, its), its.className.toString()).toEqual(place(primer, theirs));
	});

	const looks = ['plain', 'visuals', 'icons alone', 'disabled', 'subtle', 'subtle, disabled'];

	/** The styles of each button and of what is in it, while it is in a state. */
	async function during(root: Element, begin: (button: HTMLElement) => unknown) {
		const all = [];
		for (const button of root.querySelectorAll<HTMLElement>('ul button')) {
			await begin(button);
			settle();
			for (const element of [button, button.querySelector('.segmentedControl-content')!]) {
				const style = getComputedStyle(element);
				all.push([
					...[style.color, style.backgroundColor, style.cursor, style.boxShadow],
					...(element === button ? [style.outline, style.outlineOffset, style.zIndex] : [])
				]);
			}
		}
		return all;
	}

	async function hover(button: HTMLElement) {
		button.setAttribute('data-testid', 'hovered');
		await userEvent.hover(button, { force: true });
		button.removeAttribute('data-testid');
		expect(button.matches(':hover')).toBe(true);
	}

	it.each(looks)('looks like it while it is hovered: %s', async (shape) => {
		const [port, primer] = [await draw(shape), drawPrimer(shape)];
		expect(await during(port, hover)).toEqual(await during(primer, hover));
	});

	/** Holds a button down with a key, after letting go of the one before it. */
	async function hold(button: HTMLElement) {
		await userEvent.keyboard('[/Space]');
		button.focus();
		await userEvent.keyboard('[Space>]');
		expect(button.matches(':active')).toBe(true);
	}

	it.each(looks)('looks like it while it is held down: %s', async (shape) => {
		const [port, primer] = [await draw(shape), drawPrimer(shape)];
		try {
			expect(await during(port, hold)).toEqual(await during(primer, hold));
		} finally {
			await userEvent.keyboard('[/Space]');
		}
	});

	it.each(looks)('looks like it with the focus: %s', async (shape) => {
		const [port, primer] = [await draw(shape), drawPrimer(shape)];
		await userEvent.keyboard('{F8}');
		const focus = (button: HTMLElement) => {
			button.focus();
			expect(button.matches(':focus-visible')).toBe(true);
		};
		const its = await during(port, focus);
		expect(its).toEqual(await during(primer, focus));
		expect(its[0][4]).toMatch(/2px/);
	});
});
