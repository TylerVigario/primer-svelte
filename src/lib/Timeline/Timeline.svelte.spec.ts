// @primer/react 38.50.0's tests of Timeline (packages/react/src/Timeline/__tests__), and what the port does
// beyond them. The comparison with what Primer draws is in TimelinePrimer.svelte.spec.ts, and the refs are in
// ../ref.svelte.spec.ts.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { cdp, server } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, onTestFinished } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/Timeline.server.txt?raw';
import { served, type TimelineCase as Case } from '../../testing/TimelineMarkup.js';
import TimelineCase from './TimelineCase.test.svelte';
import TimelineNested from './TimelineNested.test.svelte';
import TimelineServed from './TimelineServed.test.svelte';

const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(name: Name, to: Element = document.body) {
	const element = to.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As BaseStyles sets it on the page.
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(() => {
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
});

const all = (selector: string, root: ParentNode = document) => [
	...root.querySelectorAll<HTMLElement>(selector)
];
const box = (element: Element) => element.getBoundingClientRect();
const badge = {};
const condensed = { condensed: true };
const long =
	'Said in more words than fit on one line, wherever there is little room for all of them';

/** Draws a case, in something `width` pixels wide if that is given. */
async function draw(drawn: Case, width?: number) {
	const { container } = await render(TimelineCase, { ...drawn });
	const around = container.firstElementChild as HTMLElement;
	if (width) around.style.width = `${width}px`;
	return around;
}

describe('Timeline', () => {
	it('is an ordered list of its items, without its breaks', async () => {
		const { getByRole } = await render(TimelineCase, {
			own: { 'aria-label': 'Activity', start: 3 },
			parts: [{ own: { value: 3 }, words: 'First event' }, { break: {} }, { words: 'Second event' }]
		});
		const list = getByRole('list', { name: 'Activity' });
		await expect.element(list).toHaveAttribute('start', '3');
		expect(list.element().tagName).toBe('OL');
		// As Safari takes one without markers for no list.
		expect(list.element().getAttribute('role')).toBe('list');
		expect([...list.element().children].map((child) => child.tagName)).toEqual(['LI', 'LI', 'LI']);
		expect(getByRole('listitem').elements()).toHaveLength(2);
		expect(all('.TimelineBreak')[0].getAttribute('role')).toBe('presentation');
	});

	it.each([
		[true, 'both'],
		['both', 'both'],
		['start', 'start'],
		['end', 'end'],
		[false, null],
		[undefined, null]
	] as const)('renders with clipSidebar: %s', async (clipSidebar, attribute) => {
		await draw({ own: { clipSidebar } });
		expect(all('ol')[0].getAttribute('data-clip-sidebar')).toBe(attribute);
	});

	it('is the same once the page hydrates', () => {
		const target = add('div');
		target.innerHTML = serverMarkup;
		const before = all('ol, li, div', target);
		expect(before.length).toBeGreaterThan(20);
		const app = hydrate(TimelineServed, { target, props: { names: served } });
		onTestFinished(() => unmount(app));
		flushSync();
		expect(all('ol, li, div', target)).toEqual(before);
	});
});

describe('Timeline, in its place', () => {
	it.each([false, true])(
		'has the body of an item without a badge below the others: condensed %s',
		async (isCondensed) => {
			const own = { condensed: isCondensed };
			await draw({
				parts: [
					{ own, badge, avatar: {}, words: 'One' },
					{ own, words: 'Two' }
				]
			});
			const [first, second] = all('.TimelineBody').map((body) => box(body).left);
			expect(second).toBeCloseTo(first, 0);
			const rail = getComputedStyle(all('li')[1], '::before');
			expect([rail.display, rail.top, rail.bottom]).toEqual(['block', '0px', '0px']);
		}
	);

	it.each([badge, undefined])(
		'has its actions below the body where it is narrow: badge %s',
		async (its) => {
			const own = condensed;
			await draw({ parts: [{ own, badge: its, words: 'Event', buttons: ['Revert'] }] }, 320);
			const [body, button] = [all('.TimelineBody')[0], all('button')[0]].map(box);
			expect(button.top).toBeGreaterThan(body.bottom);
			expect(button.left).toBeCloseTo(body.left, 0);
		}
	);

	it('has its actions beside the body from 480 pixels on', async () => {
		const around = await draw({ parts: [{ badge, words: 'Event', buttons: ['Revert'] }] }, 480);
		const isBeside = () => box(all('button')[0]).top < box(all('.TimelineBody')[0]).bottom;
		expect(isBeside()).toBe(true);
		around.style.width = '479px';
		expect(isBeside()).toBe(false);
	});

	it.each([900, 420])('is the other way around in right-to-left text: %s wide', async (width) => {
		const around = await draw(
			{
				parts: [
					{ avatar: {}, badge, words: 'First', buttons: ['Revert'] },
					{ own: condensed, avatar: {}, badge, words: 'Second', buttons: ['Revert'] },
					{ words: 'Third', buttons: ['Revert'] },
					// Its words leave room beside them, and its actions are at the end all the same.
					{ badge, words: 'Fourth', body: { style: 'flex: none' }, buttons: ['Revert'] }
				]
			},
			width
		);
		/** How far each part is from the start of the text's direction, and the line of each item. */
		const places = () => {
			const isLeft = document.documentElement.dir !== 'rtl';
			const from = box(around);
			const parts = all('.TimelineItem > *, .TimelineBadge, button').map((part) =>
				Math.round(isLeft ? box(part).left - from.left : from.right - box(part).right)
			);
			const rails = all('li').map((item) => {
				const { left, right } = getComputedStyle(item, '::before');
				return isLeft ? left : right;
			});
			return [parts, rails];
		};
		const before = places();
		expect(before[1]).toEqual(Array(4).fill('0px'));
		document.documentElement.dir = 'rtl';
		expect(places()).toEqual(before);
	});

	it('is as wide as what it holds, in something that is', async () => {
		const around = await draw({ parts: [{ badge, words: 'An event' }] });
		const list = all('ol')[0];
		const words = document.createRange();
		words.selectNodeContents(all('.TimelineBody')[0]);
		for (const display of ['flex', 'inline-block']) {
			around.style.display = display;
			// On one line.
			expect(words.getClientRects().length).toBe(1);
			expect(box(list).width).toBeGreaterThan(60);
			expect(box(list).width).toBeLessThan(200);
		}
	});

	it('takes the room it is given beside something else, with actions too', async () => {
		const around = await draw(
			{ own: { style: 'flex: 1' }, parts: [{ badge, words: 'An event', buttons: ['Revert'] }] },
			600
		);
		around.style.display = 'flex';
		const beside = add('span', around);
		beside.style.width = '50px';
		expect(box(all('ol')[0]).width).toBe(550);
		expect(box(all('button')[0]).right).toBeCloseTo(box(beside).left, 0);
	});

	it('leaves another one in an item as it is', async () => {
		await render(TimelineNested);
		const [inner] = all('ol[aria-label="Inner"]');
		expect(all('.TimelineBadge', inner).map((its) => box(its).height)).toEqual([32, 32]);
		expect(all('li', inner).map((item) => getComputedStyle(item).padding)).toEqual([
			'16px 0px',
			'16px 0px'
		]);
		expect(all('.TimelineItemAvatar', inner).map((its) => getComputedStyle(its).top)).toEqual([
			'32px',
			'32px'
		]);
		// As the one around it is condensed and clipped.
		expect(box(all('.TimelineBadge')[0]).height).toBe(16);
		expect(getComputedStyle(all('li')[0]).padding).toBe('0px');
	});

	it('has the words of one in an item without a badge beside their own badges', async () => {
		await render(TimelineNested, { hasBadge: false });
		const [inner] = all('ol[aria-label="Inner"]');
		const gaps = all('li', inner).map(
			(item) => box(all('.TimelineBody', item)[0]).left - box(all('.TimelineBadge', item)[0]).right
		);
		expect(gaps).toEqual([8, 8]);
	});

	it('breaks a word that is longer than its line', async () => {
		const words = 'a_very_long_name_of_a_branch'.repeat(5);
		await draw({ parts: [{ badge, words, buttons: ['Revert'] }] }, 560);
		const range = document.createRange();
		range.selectNodeContents(all('.TimelineBody')[0]);
		expect(box(all('.TimelineItemActions')[0]).left).toBeGreaterThanOrEqual(
			range.getBoundingClientRect().right
		);
	});

	it.each(['ltr', 'rtl'])('has space between its words and its actions: %s', async (dir) => {
		document.documentElement.dir = dir;
		const around = await draw({ parts: [{ badge, words: long, buttons: ['Revert'] }] });
		const range = document.createRange();
		range.selectNodeContents(all('.TimelineBody')[0]);
		const gaps = [];
		for (let width = 480; width < 620; width += 2) {
			around.style.width = `${width}px`;
			const [words, button] = [range.getBoundingClientRect(), box(all('button')[0])];
			gaps.push(Math.max(button.left - words.right, words.left - button.right));
		}
		expect(Math.min(...gaps)).toBeGreaterThan(7.5);
		// So that one of the widths is one at which the words reach as far as they can.
		expect(Math.min(...gaps)).toBeLessThan(10);
	});

	it('keeps many actions in itself where it is narrow', async () => {
		const buttons = ['View the details', 'Revert the change', 'Compare', 'Open it in a window'];
		await draw({ parts: [{ badge, words: 'Event', buttons }] }, 260);
		const [list, ...drawn] = [...all('ol'), ...all('button')].map(box);
		for (const button of drawn) expect(button.right).toBeLessThanOrEqual(list.right);
		expect(new Set(drawn.map((button) => button.top)).size).toBeGreaterThan(1);
	});

	it.runIf(server.browser === 'chromium')('has a line to be seen in forced colors', async () => {
		const session = cdp();
		await session.send('Emulation.setEmulatedMedia', {
			features: [{ name: 'forced-colors', value: 'active' }]
		});
		onTestFinished(
			async () => void (await session.send('Emulation.setEmulatedMedia', { features: [] }))
		);
		await draw({ parts: [{ badge, words: 'Event' }] });
		const text = add('span');
		text.style.color = 'CanvasText';
		const rail = getComputedStyle(all('li')[0], '::before').backgroundColor;
		expect(rail).toBe(getComputedStyle(text).color);
	});
});

describe('Timeline.Break', () => {
	/** What is on top at the middle of an element, a pixel below its upper edge. */
	const atTop = (element: Element) => {
		const { left, top, width } = box(element);
		return document.elementFromPoint(left + width / 2, top + 1);
	};

	it('covers nothing of the item after it', async () => {
		const buttons = ['Revert'];
		const item = { own: condensed, badge, words: 'Event', buttons };
		await draw({ parts: [item, { break: {} }, item] }, 600);
		const button = all('button')[1];
		button.style.height = '32px';
		expect(atTop(button)).toBe(button);
		expect(getComputedStyle(all('.TimelineBreak')[0]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
	});

	it.each([
		['an item', { badge, words: 'Event' }, '16px'],
		['a condensed one', { own: condensed, badge, words: 'Event' }, '28px'],
		['a condensed one without a badge', { own: condensed, words: 'Event' }, '12px']
	])('has the line start below its space: %s', async (_, item, start) => {
		await draw({ parts: [item, { break: {} }, item] });
		const rail = getComputedStyle(all('li')[2], '::before');
		expect(rail.maskImage).toBe(
			`linear-gradient(rgba(0, 0, 0, 0) ${start}, rgb(0, 0, 0) ${start})`
		);
		// The space is 24 pixels, which the item starts in.
		const space = box(all('li')[2]).top - box(all('li')[1]).top;
		expect(space).toBe('own' in item ? 12 : 8);
	});

	it('has what follows the timeline below its space, where it is the last part', async () => {
		const around = await draw({ parts: [{ badge, words: 'Event' }, { break: {} }] });
		const after = add('button', around);
		after.style.cssText = 'display: block';
		after.textContent = 'Comment';
		expect(box(after).top).toBe(box(all('.TimelineBreak')[0]).top + 24);
		expect(atTop(after)).toBe(after);
	});
});
