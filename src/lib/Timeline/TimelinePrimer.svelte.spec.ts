// A comparison of Timeline with what @primer/react 38.50.0 draws, by its markup, its styles and its layout.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/dark.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { asDrawn, asPorted, primerMarkup, timelines } from '../../testing/TimelineMarkup.js';
import primerStyles from '../../testing/TimelinePrimer.css?raw';
import TimelineCase from './TimelineCase.test.svelte';

const added: Element[] = [];

function addStyle(styles: string) {
	const style = document.head.appendChild(document.createElement('style'));
	added.push(style);
	style.textContent = styles;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	addStyle('* { box-sizing: border-box; } .picture { display: block; width: 40px; height: 40px; }');
});

afterEach(() => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['data-color-mode', 'data-light-theme', 'data-dark-theme'])
		document.documentElement.removeAttribute(name);
});

/** Primer's stylesheet with the styles in which the port departs from it, by the names of its parts. */
const departed = (primerStyles + onPurpose()).replace(
	/\.(Timeline\w*)(?![\w-])/g,
	(written, name: string) =>
		primerStyles.match(new RegExp(`\\.prc-Timeline-${name}-[\\w-]{5}`))?.[0] ?? written
);

function onPurpose() {
	return `
		.Timeline:not(:has(.TimelineItemActions)) { container-type: normal; }
		.TimelineBody { overflow-wrap: break-word; }
		.TimelineBreak { position: static; z-index: auto; background: none; }
		.TimelineBreak:last-child { margin-bottom: 0; }
		.TimelineBreak + .TimelineItem::before {
			mask-image: linear-gradient(to bottom, transparent 16px, #000 16px);
		}
		.TimelineBreak + .TimelineItem[data-condensed]::before {
			mask-image: linear-gradient(to bottom, transparent 28px, #000 28px);
		}
		.TimelineItemActions { padding-inline-start: 8px; }
		@container (width < 480px) {
			.TimelineItemActions { padding-inline-start: 0; flex-wrap: wrap; }
		}
	`;
}

/** Draws a case as the port does, and beside it Primer's markup with its styles, each as wide as `width`. */
async function drawBoth(name: string, width: number, styles = departed) {
	const { container } = await render(TimelineCase, { ...timelines[name] });
	const around = container.firstElementChild as HTMLElement;
	Object.assign(around.style, { width: `${width}px`, padding: '0 80px', position: 'relative' });
	addStyle(styles);
	const theirs = around.cloneNode() as HTMLElement;
	theirs.innerHTML = primerMarkup[name];
	document.body.append(theirs);
	added.push(theirs);
	return [around, theirs].map((drawn) => drawn.querySelector('ol')!);
}

const elements = (root: Element) => [root, ...root.querySelectorAll('*:not(svg *)')];

/** The styles of `port` that `primer` has otherwise. */
const differing = (port: Element, primer: Element) =>
	[undefined, '::before', '::after'].flatMap((pseudo) => {
		const [its, theirs] = [port, primer].map((element) => getComputedStyle(element, pseudo));
		return [...its]
			.filter((name) => !name.startsWith('--'))
			.filter((name) => its.getPropertyValue(name) !== theirs.getPropertyValue(name))
			.map((name) => {
				const values = [its, theirs].map((style) => style.getPropertyValue(name));
				return `${port.getAttribute('class')} ${pseudo ?? ''} ${name}: ${values.join(', not ')}`;
			});
	});

/** Where an element is in its timeline, and its size. */
function place(element: Element) {
	const from = element.closest('ol')!.getBoundingClientRect();
	const { x, y, width, height } = element.getBoundingClientRect();
	return [x - from.x, y - from.y, width, height].map((length) => Math.round(length * 10) / 10 + 0);
}

const names = Object.keys(timelines);

describe("Timeline, beside Primer's", () => {
	it.each(names)("draws Primer's markup: %s", async (name) => {
		const { container } = await render(TimelineCase, { ...timelines[name] });
		expect(asDrawn(container.firstElementChild!.innerHTML)).toBe(asPorted(primerMarkup[name]));
	});

	describe.each([
		['wide', 900],
		['narrow', 420]
	])('on a %s page', (_, width) => {
		it.each(names)('looks like it: %s', async (name) => {
			const [port, primer] = (await drawBoth(name, width)).map(elements);
			expect(port.length).toBe(primer.length);
			expect(port.flatMap((its, index) => differing(its, primer[index]))).toEqual([]);
			expect(port.map(place)).toEqual(primer.map(place));
		});
	});

	// The port's parts are where Primer's are without any change to its stylesheet, but for the space before the
	// actions, which the words of a wide one have that much less of, and the space a last break leaves below it.
	describe.each([900, 420])('with its own stylesheet, %s wide', (width) => {
		it.each(names)('is laid out as it is: %s', async (name) => {
			const [port, primer] = await drawBoth(name, width, primerStyles);
			const isPlace = (element: Element) => !element.matches('.TimelineBody, .TimelineItemActions');
			const places = [port, primer].map((list) => elements(list).map(place));
			const kept = elements(port).map((element) => width < 480 || isPlace(element));
			const [ours, theirs] = places.map((all) => all.filter((_, index) => kept[index]));
			if (port.lastElementChild?.matches('.TimelineBreak')) ours[0][3] -= 16;
			expect(ours).toEqual(theirs);
		});
	});

	it.each(['variants', 'condensed', 'broken'])(
		'looks like it in the dark theme: %s',
		async (name) => {
			const both = await drawBoth(name, 900);
			const color = () =>
				getComputedStyle(both[0].querySelector('li')!, '::before').backgroundColor;
			const light = color();
			Object.assign(document.documentElement.dataset, { colorMode: 'dark', darkTheme: 'dark' });
			expect(color()).not.toBe(light);
			const [port, primer] = both.map(elements);
			expect(port.flatMap((its, index) => differing(its, primer[index]))).toEqual([]);
		}
	);
});
