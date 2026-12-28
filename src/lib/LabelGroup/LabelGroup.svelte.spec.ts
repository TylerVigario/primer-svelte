import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import {
	asDrawn,
	asPorted,
	groups,
	numbered,
	primerMarkup,
	type LabelGroupCase
} from '../../testing/LabelGroupMarkup.js';
import primerStyles from '../../testing/LabelGroupPrimer.css?raw';
import serverMarkup from '../../testing/LabelGroup.server.txt?raw';
import { LabelGroup } from './index.js';
import LabelGroupCaseTest from './LabelGroupCase.test.svelte';
import LabelGroupTwice from './LabelGroupTwice.test.svelte';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];
/** The pixels between labels. */
const gap = 4;

function addStyles(styles: string) {
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = styles;
	added.push(style);
	return style;
}

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	addStyles(`
		* { box-sizing: border-box; }
		body { margin: 0; }
		.label { display: block; width: 40px; height: 20px; overflow: hidden; white-space: nowrap; padding: 0; }
		${buttonStyles} ${primerStyles}
	`);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.restoreAllMocks();
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('dir');
});

const frames = async (count = 3) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};
async function draw(given: LabelGroupCase) {
	const drawn = await render(LabelGroupCaseTest, given);
	await frames();
	return {
		remove: () => drawn.unmount(),
		redraw: async (next: Partial<LabelGroupCase>) => {
			await drawn.rerender(next);
			await frames();
		}
	};
}

const group = (index = 0) =>
	document.querySelectorAll<HTMLElement>('[data-component="LabelGroup"]')[index];
const toggle = () =>
	document.querySelector<HTMLElement>('[data-component="LabelGroup.Toggle"] button');
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
const button = (name: string) => page.getByRole('button', { name, exact: true });
const isSeen = (element: Element) => getComputedStyle(element).visibility === 'visible';
/** The labels seen, and what the button says. */
const seen = (index = 0) =>
	[...group(index).children]
		.filter(isSeen)
		.map((child) => (child.querySelector('[aria-hidden]') ?? child).textContent.trim())
		.map((text) => text.replace('Label ', ''))
		.join(' ');
const focused = () => {
	const { activeElement } = document;
	return activeElement === document.body
		? undefined
		: (activeElement?.getAttribute('aria-label') ?? activeElement?.textContent.trim());
};
async function open() {
	await userEvent.click(toggle()!);
	await expect.poll(dialog).not.toBeNull();
	await frames();
}

describe('LabelGroup, as Primer draws it', () => {
	it.each(Object.keys(groups))('%s', async (name) => {
		const { open: opens, ...given } = groups[name];
		await draw(given);
		if (opens) await userEvent.click(toggle()!);
		await frames();

		const primer = primerMarkup[name];
		expect(asDrawn(group().outerHTML)).toBe(asPorted(primer.group));
		expect(dialog() === null).toBe(primer.overlay === undefined);
		if (primer.overlay) expect(asDrawn(dialog()!.outerHTML)).toBe(asPorted(primer.overlay));
	});

	/** Primer's own markup, drawn beside the port's, with the class of each of its parts. */
	it.each(Object.keys(groups))('%s, in its styles', async (name) => {
		const { open: opens, ...given } = groups[name];
		await draw(given);
		if (opens) await userEvent.click(toggle()!);
		await frames();

		const beside = document.querySelector('.around')!.cloneNode() as HTMLElement;
		beside.innerHTML = primerMarkup[name].group;
		document.body.append(beside);
		added.push(beside);
		const pairs = [[group(), beside.firstElementChild!]];
		const parts = [...group().children];
		for (const [index, part] of parts.entries()) pairs.push([part, pairs[0][1].children[index]]);

		if (primerMarkup[name].overlay) {
			const own = dialog()!.querySelector('.OverlayContainer')!;
			const overlay = document.createElement('div');
			overlay.innerHTML = primerMarkup[name].overlay;
			const theirs = overlay.querySelector<HTMLElement>('[class*="OverlayContainer"]')!;
			// The button's font is this browser's.
			theirs.style.width = getComputedStyle(own).width;
			own.after(theirs);
			added.push(theirs);
			pairs.push([own, theirs], [own.children[0], theirs.children[0]]);
			expect(getComputedStyle(own.children[1]).flexShrink).toBe('0');
		}

		for (const [own, theirs] of pairs) {
			const [its, primers] = [own, theirs].map((element) => getComputedStyle(element));
			for (const property of its) {
				expect(its.getPropertyValue(property), `${own.className} ${property}`).toBe(
					primers.getPropertyValue(property)
				);
			}
		}
	});
});

describe('LabelGroup, with as many labels as there is room for', () => {
	/** What is wrong with what is seen, if anything. */
	function faults(count: number) {
		const box = group().getBoundingClientRect();
		const labels = [...group().children].filter((child) => !child.contains(toggle()));
		const shown = labels.filter(isSeen);
		const parts = [...shown, ...(toggle() ? [toggle()!.parentElement!] : [])];
		const rtl = getComputedStyle(group()).direction === 'rtl';
		const found: string[] = [];
		if (labels.length !== count) found.push(`${labels.length} labels`);
		if (shown.some((label, index) => label !== labels[index])) found.push('hides one in between');
		if (toggle() && seen().split(' ').at(-1) !== `+${count - shown.length}`) found.push('counts');
		if (!toggle() && shown.length < count) found.push('has no button');

		// Along the line, from where it starts.
		let end = 0;
		for (const part of parts) {
			const { left, right, width } = part.getBoundingClientRect();
			const start = rtl ? box.right - right : left - box.left;
			if (Math.abs(start - end) > 0.1) found.push(`${part.textContent.trim()} is at ${start}`);
			end = start + width + gap;
		}
		const taken = end - gap;
		if (taken > box.width + 0.1 && shown.length) found.push(`takes ${taken} of ${box.width}`);

		const all = labels.reduce(
			(sum, label) => sum + label.getBoundingClientRect().width + gap,
			-gap
		);
		if (toggle() && all <= box.width) found.push('hides some though all fit');
		// The button with one less in it is at most as wide, but for its digits.
		const next = labels[shown.length]?.getBoundingClientRect().width;
		if (next && taken + gap + next + 2 <= box.width) found.push('has room for one more');
		return found.map((fault) => `${box.width}: ${fault}`);
	}

	it.each(['ltr', 'rtl'])('shows the first ones that fit, at any width, %s', async (dir) => {
		document.documentElement.dir = dir;
		const labels = numbered(14);
		const { redraw } = await draw({ labels, own: { visibleChildCount: 'auto' }, width: 700 });
		expect(seen()).toBe('1 2 3 4 5 6 7 8 9 10 11 12 13 14');
		const found: string[] = [];
		const counts = new Set<string>();
		for (const width of [400, 250, 249, 248, 247, 246, 245, 240, 170, 80, 60, 640, 612, 611, 616]) {
			await redraw({ width });
			found.push(...faults(14));
			const before = seen();
			counts.add(before);
			await frames(1);
			if (seen() !== before) found.push(`${width}: doesn't settle`);
		}
		expect(found).toEqual([]);
		expect(counts.size).toBeGreaterThan(5);
	});

	it('shows them all again as soon as they fit', async () => {
		const labels = numbered(5);
		const { redraw } = await draw({ labels, own: { visibleChildCount: 'auto' }, width: 216 });
		expect(seen()).toBe('1 2 3 4 5');
		await redraw({ width: 215 });
		expect(seen()).toMatch(/^1 2 3 4? ?\+\d$/);
		await redraw({ width: 216 });
		expect(seen()).toBe('1 2 3 4 5');
	});

	it('has no item but its labels where all fit', async () => {
		await draw({ labels: numbered(5), own: { visibleChildCount: 'auto' } });
		expect(page.getByRole('listitem').elements().length).toBe(5);
	});

	it('follows its labels as they come, go and move', async () => {
		const { redraw } = await draw({
			labels: ['a', 'b', 'c', 'd', 'e'],
			own: { visibleChildCount: 'auto' },
			width: 190
		});
		expect(seen()).toBe('a b c +2');
		await redraw({ labels: ['z', 'a', 'b', 'c', 'd', 'e'] });
		expect(seen()).toBe('z a b +3');
		await redraw({ labels: ['e', 'd', 'c', 'b', 'a', 'z', 'y'] });
		expect(seen()).toBe('e d c +4');
		await redraw({ labels: ['e', 'z'] });
		expect(seen()).toBe('e z');
		await redraw({ labels: ['e', 'z', 'x', 'w', 'v'] });
		expect(seen()).toBe('e z x +2');
		await redraw({ labels: [] });
		expect(seen()).toBe('');
	});

	it('follows the sizes of its labels, and of the button', async () => {
		const { redraw } = await draw({
			labels: numbered(5),
			own: { visibleChildCount: 'auto' },
			width: 190
		});
		expect(seen()).toBe('1 2 3 +2');
		const larger = addStyles('.label { width: 60px !important }');
		await frames();
		expect(seen()).toBe('1 2 +3');
		larger.textContent =
			'.label { width: 41px !important } [data-component="LabelGroup.Toggle"] button { width: 100px }';
		await frames();
		expect(seen()).toBe('1 2 +3');
		larger.textContent = '';
		await frames();
		expect(seen()).toBe('1 2 3 +2');

		// Where as many labels would fit but for the button.
		await redraw({ width: 170 });
		expect(seen()).toBe('1 2 3 +2');
		larger.textContent =
			'.label { width: 41px !important } [data-component="LabelGroup.Toggle"] button { width: 100px }';
		await frames();
		expect(seen()).toBe('1 +4');
	});

	it.each(['4.4px', '4.01px', '12.3px'])(
		'settles in just the room it takes, %s apart',
		async (space) => {
			addStyles(`
			.around { display: inline-block }
			[data-component="LabelGroup"] { gap: ${space} !important }
		`);
			await draw({ labels: numbered(14), own: { visibleChildCount: 'auto' } });
			for (let frame = 0; frame < 4; frame++) {
				expect(toggle()).toBeNull();
				await frames(1);
			}
		}
	);

	it('leaves the space there is between its labels', async () => {
		addStyles('[data-component="LabelGroup"] { gap: 16px !important }');
		await draw({ labels: numbered(5), own: { visibleChildCount: 'auto' }, width: 190 });
		expect(seen()).toBe('1 2 +3');
	});

	it('is right as it is displayed after it is drawn', async () => {
		const hidden = addStyles('.around { display: none }');
		await draw({ labels: numbered(5), own: { visibleChildCount: 'auto' }, width: 190 });
		hidden.textContent = '';
		await frames();
		expect(seen()).toBe('1 2 3 +2');
	});

	it('settles in an element that is as wide as what is in it', async () => {
		const loops: string[] = [];
		const listen = (event: ErrorEvent) => void loops.push(event.message);
		window.addEventListener('error', listen);
		const around = addStyles('.around { display: inline-block; max-width: 190px }');
		await draw({ labels: numbered(5), own: { visibleChildCount: 'auto' } });
		expect(seen()).toBe('1 2 3 +2');
		around.textContent = '.around { display: inline-block }';
		await frames();
		expect(seen()).toBe('1 2 3 4 5');
		expect(group().offsetWidth).toBe(216);
		window.removeEventListener('error', listen);
		expect(loops).toEqual([]);
	});

	it('stops following once it is gone', async () => {
		const sizes = vi.spyOn(ResizeObserver.prototype, 'disconnect');
		const children = vi.spyOn(MutationObserver.prototype, 'disconnect');
		const { redraw, remove } = await draw({
			labels: numbered(5),
			own: { visibleChildCount: 'auto' }
		});
		await redraw({ own: {} });
		expect([sizes, children].map((spy) => spy.mock.calls.length)).toEqual([1, 1]);
		expect(group().dataset.overflow).toBe('inline');
		await redraw({ own: { visibleChildCount: 2 } });
		expect(seen()).toBe('1 2 +3');
		await remove();
		expect([sizes, children].map((spy) => spy.mock.calls.length)).toEqual([2, 2]);
	});

	it('observes itself again only after the button comes or goes, and not once it is gone', async () => {
		const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
		const { redraw, remove } = await draw({
			labels: numbered(5),
			own: { visibleChildCount: 'auto' },
			width: 190
		});
		const observed = () => observe.mock.calls.filter(([target]) => target === group()).length;
		expect(observed()).toBe(2);
		await redraw({ width: 191 });
		expect(observed()).toBe(2);
		await redraw({ width: 400 });
		expect(observed()).toBe(3);

		const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');
		const last = group().children[4];
		await redraw({ labels: numbered(4) });
		expect(unobserve.mock.calls).toEqual([[last]]);

		// Before the frame after the one in which the button comes.
		const request = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(123);
		const cancel = vi.spyOn(window, 'cancelAnimationFrame');
		document.querySelector<HTMLElement>('.around')!.style.width = '100px';
		await expect.poll(toggle).not.toBeNull();
		expect(request).toHaveBeenCalledOnce();
		await remove();
		expect(cancel).toHaveBeenCalledExactlyOnceWith(123);
	});
});

describe('LabelGroup, with a number of labels', () => {
	it('shows that many of them', async () => {
		const { redraw } = await draw({ labels: numbered(5), own: { visibleChildCount: 3 } });
		expect(seen()).toBe('1 2 3 +2');
		await redraw({ own: { visibleChildCount: 1 } });
		expect(seen()).toBe('1 +4');
		await redraw({ own: { visibleChildCount: 4 } });
		expect(seen()).toBe('1 2 3 4 +1');
		await redraw({ own: { visibleChildCount: 0 } });
		expect(seen()).toBe('+5');
		await redraw({ own: { visibleChildCount: -1 } });
		expect(seen()).toBe('+5');
		await redraw({ own: { visibleChildCount: 2.5 } });
		expect(seen()).toBe('1 2 3 +2');
		await redraw({ own: { visibleChildCount: 5 } });
		expect(seen()).toBe('1 2 3 4 5');
		await redraw({ own: {} });
		expect(seen()).toBe('1 2 3 4 5');
	});

	it('shows fewer where there is no room for them', async () => {
		const { redraw } = await draw({
			labels: numbered(5),
			own: { visibleChildCount: 4 },
			width: 150
		});
		expect(seen()).toBe('1 2 +3');
		await redraw({ width: 400 });
		expect(seen()).toBe('1 2 3 4 +1');
	});

	it('follows its labels as they come and go', async () => {
		const { redraw } = await draw({ labels: ['a', 'b', 'c'], own: { visibleChildCount: 2 } });
		expect(seen()).toBe('a b +1');
		await redraw({ labels: ['z', 'a', 'b', 'c', 'd'] });
		expect(seen()).toBe('z a +3');
		await redraw({ labels: ['d'] });
		expect(seen()).toBe('d');
	});
});

describe('LabelGroup, with an overlay', () => {
	const three = { labels: numbered(5), own: { visibleChildCount: 3 } };

	it('shows all labels in a dialog, and hands the focus back', async () => {
		await draw(three);
		expect(toggle()!.getAttribute('aria-haspopup')).toBe('dialog');
		await expect.element(button('Show +2 more')).toBeVisible();
		await open();
		await expect
			.element(page.getByRole('dialog', { name: 'All 5 labels', exact: true }))
			.toBeVisible();
		expect(dialog()!.querySelectorAll('.label').length).toBe(5);
		expect(document.activeElement!.closest('[role="dialog"]')).toBe(dialog());
		expect(document.activeElement!.tagName).toBe('BUTTON');
		await userEvent.keyboard('{Enter}');
		await expect.poll(dialog).toBeNull();
		expect(document.activeElement).toBe(toggle());
		expect(seen()).toBe('1 2 3 +2');
	});

	it('gives the focus to the first of its labels that takes it, each a tab stop', async () => {
		await draw({ ...three, kind: 'button' });
		toggle()!.focus();
		await userEvent.keyboard(' ');
		await expect.poll(dialog).not.toBeNull();
		await expect.poll(focused).toBe('Label 1');
		await userEvent.keyboard('{Tab}{Tab}{Tab}{Tab}');
		expect(focused()).toBe('Label 5');
		expect(document.activeElement!.closest('[role="dialog"]')).toBe(dialog());
		await userEvent.keyboard('{Escape}');
		await expect.poll(dialog).toBeNull();
		expect(document.activeElement).toBe(toggle());
	});

	it('closes with a click outside', async () => {
		addStyles('.around { margin: 60px 200px }');
		await draw(three);
		await open();
		await userEvent.click(button('Before'));
		await expect.poll(dialog).toBeNull();
	});

	it.each(['ltr', 'rtl'])('covers its labels and the button, %s', async (dir) => {
		document.documentElement.dir = dir;
		addStyles('.around { margin: 60px 200px }');
		await draw({ ...three, own: { visibleChildCount: 4 } });
		await open();
		const labels = [...group().children].filter(isSeen);
		const [first, last] = [labels[0], toggle()!].map((part) => part.getBoundingClientRect());
		await expect
			.poll(() => {
				const box = dialog()!.getBoundingClientRect();
				const [start, end] =
					dir === 'ltr'
						? [first.left - box.left, box.right - last.right]
						: [box.right - first.right, last.left - box.left];
				// Adding 0 makes a -0, which a distance just below 0 is rounded to, a 0.
				return [start, end, last.top - box.top].map((distance) => Math.round(distance) + 0);
			})
			.toEqual([0, 8, 8]);
	});

	it('stays open as its labels go, until it is closed', async () => {
		const { redraw } = await draw(three);
		await open();
		await redraw({ labels: numbered(2) });
		expect(dialog()!.getAttribute('aria-label')).toBe('All 2 labels');
		await userEvent.keyboard('{Enter}');
		await expect.poll(dialog).toBeNull();
		expect(toggle()).toBeNull();
		expect(seen()).toBe('1 2');
	});
});

describe('LabelGroup, inline', () => {
	const inline = { overflowStyle: 'inline', visibleChildCount: 3 };

	it('shows the rest after the others, and hides them again', async () => {
		await draw({ labels: numbered(5), own: inline });
		expect(toggle()!.hasAttribute('aria-haspopup')).toBe(false);
		await userEvent.click(button('Show +2 more'));
		expect(seen()).toBe('1 2 3 4 5 Show less');
		expect(focused()).toBe('Show less');
		expect(dialog()).toBeNull();
		await userEvent.keyboard('{Enter}');
		expect(seen()).toBe('1 2 3 +2');
		expect(document.activeElement).toBe(toggle());
	});

	it('gives the focus back at once where the labels are measured', async () => {
		await draw({
			labels: numbered(5),
			own: { ...inline, visibleChildCount: 'auto' },
			width: 190
		});
		await userEvent.click(toggle()!);
		expect(focused()).toBe('Show less');
		toggle()!.click();
		await tick();
		expect(seen()).toBe('1 2 3 +2');
		expect(document.activeElement).toBe(toggle());
	});

	it('counts what is hidden as it hides them again, whatever its width was meanwhile', async () => {
		const { redraw } = await draw({
			labels: numbered(5),
			own: { ...inline, visibleChildCount: 'auto' },
			width: 190
		});
		await userEvent.click(toggle()!);
		await redraw({ width: 130 });
		expect(seen()).toBe('1 2 3 4 5 Show less');
		await userEvent.click(toggle()!);
		await frames();
		expect(seen()).toBe('1 2 +3');
	});

	it('has no button once it shows all labels anyway', async () => {
		const { redraw } = await draw({ labels: numbered(5), own: inline });
		await userEvent.click(toggle()!);
		await redraw({ own: { overflowStyle: 'inline' } });
		expect(seen()).toBe('1 2 3 4 5');
	});

	it('gives the focus to the first label newly shown, in its own group', async () => {
		await render(LabelGroupTwice);
		await frames();
		expect([seen(0), seen(1)]).toEqual(['1 2 3 +2', '1 2 +3']);
		await userEvent.click(group(0).querySelector('[data-component="LabelGroup.Toggle"] button')!);
		expect(focused()).toBe('Label 4');
		expect(group(0).contains(document.activeElement)).toBe(true);
		await userEvent.click(group(1).querySelector('[data-component="LabelGroup.Toggle"] button')!);
		expect(focused()).toBe('Label 3');
		expect(group(1).contains(document.activeElement)).toBe(true);
		expect(seen(0)).toBe('1 2 3 4 5 Show less');
	});
});

it('hides the labels after a number of them on the server, which it takes over', async () => {
	const target = document.body.appendChild(document.createElement('div'));
	added.push(target);
	target.innerHTML = serverMarkup;
	expect(seen()).toBe('1 2 3 +2');
	const shown: string[] = [];
	const observer = new MutationObserver(() => shown.push(seen()));
	observer.observe(target, { subtree: true, attributes: true, attributeFilter: ['class'] });
	const app = hydrate(LabelGroupCaseTest, {
		target,
		props: { labels: numbered(5), own: { visibleChildCount: 3 } }
	});
	await frames();
	observer.disconnect();
	expect(seen()).toBe('1 2 3 +2');
	expect(shown).toEqual([]);
	await unmount(app);
});

it('says where an item goes', async () => {
	await expect(render(LabelGroup.Item)).rejects.toThrow('LabelGroup.Item goes in a LabelGroup.');
});
