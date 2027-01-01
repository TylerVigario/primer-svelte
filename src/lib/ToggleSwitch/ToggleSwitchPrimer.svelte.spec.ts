// A comparison of ToggleSwitch with what @primer/react 38.50.0 draws, by its markup and its styles.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/dark.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { asDrawn, asPorted, primerMarkup, switches } from '../../testing/ToggleSwitchMarkup.js';
import primerStyles from '../../testing/ToggleSwitchPrimer.css?raw';
import ToggleSwitchCase from './ToggleSwitchCase.test.svelte';

type Shape = keyof typeof switches;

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
	for (const name of ['data-color-mode', 'data-light-theme', 'data-dark-theme'])
		document.documentElement.removeAttribute(name);
});

async function draw(shape: Shape) {
	const { container } = await render(ToggleSwitchCase, { own: switches[shape] });
	const around = container.firstElementChild as HTMLElement;
	around.style.position = 'relative';
	return around.lastElementChild as HTMLElement;
}

/** Draws Primer's markup with its styles, beside the same text as the port's. */
function drawPrimer(shape: Shape, port: HTMLElement) {
	add('style', document.head).textContent = primerStyles;
	const theirs = port.parentElement!.cloneNode(true) as HTMLElement;
	document.body.append(theirs);
	added.push(theirs);
	theirs.lastElementChild!.outerHTML = primerMarkup[shape];
	return theirs.lastElementChild as HTMLElement;
}

function settle() {
	for (const animation of document.getAnimations()) {
		if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
	}
}

const is = (element: Element, ...names: string[]) =>
	names.some((name) => element.classList.contains(name));

const moved =
	/^(transform|position|left|right|top|bottom|inset-(inline|block)-(start|end)|transition-property)$/;

/**
 * Styles that differ on purpose: Svelte gives an animation a name of its own, and a spinner turns. The port's
 * icons and knob are moved by where they start, its button neither shrinks nor cuts its touch area off, its
 * text is next to it, and a text that is hidden is cut.
 */
const isLeftOut = (port: Element, name: string) =>
	name.startsWith('animation-') ||
	(is(port, 'SpinnerAnimation') && name === 'transform') ||
	(is(port, 'IconContainer', 'ToggleKnob') && moved.test(name)) ||
	(is(port, 'SwitchButton') && /^(flex-shrink|overflow-[a-z-]+)$/.test(name)) ||
	(is(port, 'StatusTextItem') && /^(text-align|overflow-[a-z-]+)$/.test(name));

const pseudos = [undefined, '::before', '::after'];

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	pseudos.flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...its]
			.filter((name) => !isLeftOut(port, name))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.getAttribute('class')} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

const elements = (root: Element) => [root, ...root.querySelectorAll('*:not(svg *)')];

function pairs(port: Element, primer: Element) {
	const [its, theirs] = [port, primer].map(elements);
	expect(its.length).toBe(theirs.length);
	return its.map((element, index) => [element, theirs[index]] as const);
}

const shapes = Object.keys(switches) as Shape[];

describe("ToggleSwitch, beside Primer's", () => {
	it.each(shapes)("draws Primer's markup: %s", async (shape) => {
		const drawn = await draw(shape);
		await expect.poll(() => asDrawn(drawn.outerHTML)).toBe(asPorted(primerMarkup[shape]));
	});

	it.each(shapes)('looks like it: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(shape, port);
		await expect
			.poll(() => port.querySelector('[id]')!.textContent.trim())
			.toBe(primer.querySelector('#loadingLabel')!.textContent);
		settle();
		const both = pairs(port, primer);
		expect(both.flatMap(([its, theirs]) => differing(its, theirs))).toEqual([]);

		const place = (root: Element, element: Element) => {
			const from = root.getBoundingClientRect();
			const { x, y, width, height } = element.getBoundingClientRect();
			return [x - from.x, y - from.y, width, height].map(
				(length) => Math.round(length * 10) / 10 + 0
			);
		};
		// A spinner turns.
		for (const [its, theirs] of both.filter(([its]) => !is(its, 'SpinnerAnimation')))
			expect(place(port, its), its.getAttribute('class')!).toEqual(place(primer, theirs));
	});

	it.each(['off', 'on', 'disabled', 'on and disabled'] as const)(
		'looks like it in the dark theme: %s',
		async (shape) => {
			const port = await draw(shape);
			const primer = drawPrimer(shape, port);
			const light = getComputedStyle(port.querySelector('button')!).backgroundColor;
			Object.assign(document.documentElement.dataset, { colorMode: 'dark', darkTheme: 'dark' });
			settle();
			expect(getComputedStyle(port.querySelector('button')!).backgroundColor).not.toBe(light);
			expect(pairs(port, primer).flatMap(([its, theirs]) => differing(its, theirs))).toEqual([]);
		}
	);

	const looks = ['off', 'on', 'disabled', 'on and disabled', 'small', 'loading'] as const;

	/** The styles of the switch and its parts, while it is in a state. */
	async function during(root: Element, begin: (button: HTMLElement) => unknown) {
		const button = root.querySelector('button')!;
		await begin(button);
		settle();
		return [button, button.lastElementChild!, root.querySelector('[data-hidden="false"]')!].map(
			(element) => {
				const style = getComputedStyle(element);
				return [
					...[style.color, style.backgroundColor, style.borderTopColor, style.cursor],
					...(element === button ? [style.outline, style.outlineOffset] : [])
				];
			}
		);
	}

	async function hover(button: HTMLElement) {
		button.setAttribute('data-testid', 'hovered');
		await userEvent.hover(button, { force: true });
		button.removeAttribute('data-testid');
		expect(button.matches(':hover')).toBe(true);
	}

	it.each(looks)('looks like it while it is hovered: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(shape, port);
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
		const port = await draw(shape);
		const primer = drawPrimer(shape, port);
		try {
			const its = await during(port, hold);
			// As letting go of the port's turns it on or off.
			expect(its).toEqual(await during(primer, hold));
		} finally {
			await userEvent.keyboard('[/Space]');
		}
	});

	it.each(looks)('looks like it with the focus: %s', async (shape) => {
		const port = await draw(shape);
		const primer = drawPrimer(shape, port);
		await userEvent.keyboard('{F8}');
		const focus = (button: HTMLElement) => {
			button.focus();
			expect(button.matches(':focus-visible')).toBe(true);
		};
		const its = await during(port, focus);
		expect(its).toEqual(await during(primer, focus));
		expect(its[0][4]).toMatch(/2px/);
	});

	it('looks like it with the focus after a click', async () => {
		const port = await draw('off');
		const primer = drawPrimer('off', port);
		const click = async (button: HTMLElement) => {
			button.setAttribute('data-testid', 'clicked');
			await userEvent.click(button, { force: true });
			button.removeAttribute('data-testid');
			// As Safari doesn't give a button the focus then.
			button.focus();
			expect(button.matches(':focus:not(:focus-visible)')).toBe(true);
			return getComputedStyle(button).outline;
		};
		const its = await click(port.querySelector('button')!);
		expect(its).toMatch(/1px/);
		expect(its).toBe(await click(primer.querySelector('button')!));
	});
});
