// @primer/react 38.50.0's own tests (packages/react/src/live-region/__tests__), case by case, and
// tests of what departs from Primer. Its tests of React's renders and of StrictMode are left out.
import { templateContent, type LiveRegionElement } from '@primer/live-region-element';
import { hydrate, unmount as unmountApp } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { withoutComments } from '../../testing/RadioGroupMarkup.js';
import serverMarkup from '../../testing/Announcements.server.txt?raw';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.svelte';
import Announcements from './Announcements.test.svelte';

// What was said, where and how, in order.
let said: string[] = [];
let watches: MutationObserver[] = [];

const regions = () => [...document.querySelectorAll<LiveRegionElement>('live-region')];

function listen(region: LiveRegionElement) {
	const where = region.closest('dialog') ? 'dialog' : 'page';
	for (const politeness of ['polite', 'assertive']) {
		const words = region.shadowRoot!.getElementById(politeness)!;
		const hear = () => said.push(`${where}, ${politeness}: ${words.textContent}`);
		if (words.textContent) hear();
		const watch = new MutationObserver(hear);
		watch.observe(words, { childList: true });
		watches.push(watch);
	}
}

// One of the page's own, as Primer's tests have.
function addRegion(container: Element = document.body) {
	const region = document.createElement('live-region');
	container.append(region);
	listen(region);
	return region;
}

// Runs what waits for the time given, and lets observers and promises have their turn.
async function pass(ms = 0) {
	await vi.advanceTimersByTimeAsync(ms);
	await new Promise<void>((resolve) => {
		const { port1, port2 } = new MessageChannel();
		port1.onmessage = () => resolve();
		port2.postMessage(null);
	});
	await vi.advanceTimersByTimeAsync(0);
}

function openDialog(modal = true) {
	const dialog = document.body.appendChild(document.createElement('dialog'));
	if (modal) dialog.showModal();
	else dialog.show();
	return dialog;
}

beforeEach(() => {
	vi.useFakeTimers();
	said = [];
	watches = [];
});

afterEach(async () => {
	// A region that is new has what is said next wait for it, in the next test too.
	await pass(1000);
	vi.useRealTimers();
	for (const watch of watches) watch.disconnect();
	for (const added of document.querySelectorAll('live-region, dialog')) added.remove();
	document.documentElement.removeAttribute('dir');
});

describe('Announce', () => {
	beforeEach(() => void addRegion());

	it('should have a default politeness of `polite`', async () => {
		await render(Announcements, { words: 'test' });
		await pass();
		expect(said).toEqual(['page, polite: test']);
	});

	it('should support an `assertive` politeness', async () => {
		await render(Announcements, { words: 'test', given: { politeness: 'assertive' } });
		await pass();
		expect(said).toEqual(['page, assertive: test']);
	});

	it('should pass additional props to the container element', async () => {
		const { container } = await render(Announcements, {
			words: 'test',
			given: { class: 'mine', title: 'Title' }
		});
		const drawn = container.firstElementChild!;
		expect(withoutComments(drawn.outerHTML)).toBe(
			'<div data-testid="container" class="mine" title="Title">test</div>'
		);
	});

	it('should support customizing the container element with `as`', async () => {
		const { container } = await render(Announcements, { words: 'test', given: { as: 'span' } });
		expect(container.firstElementChild!.tagName).toBe('SPAN');
	});

	it('should not announce the contents of the container if `hidden`, nor hide it', async () => {
		const { container, rerender } = await render(Announcements, {
			words: 'test',
			given: { hidden: true }
		});
		await rerender({ words: 'other' });
		await pass();
		expect(said).toEqual([]);
		expect(container.firstElementChild!.checkVisibility()).toBe(true);
		expect(container.firstElementChild!.hasAttribute('hidden')).toBe(false);
	});

	it.each(['display: none', 'visibility: hidden'])(
		'should not announce the contents of the container if `%s`',
		async (style) => {
			await render(Announcements, { words: 'test', given: { style } });
			await pass();
			expect(said).toEqual([]);
		}
	);

	it('is said where only screen readers find it, as in VisuallyHidden', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		await render(VisuallyHidden, { target, props: { id: 'hidden' } });
		const hidden = document.getElementById('hidden')!;
		await render(Announcements, { target: hidden, props: { words: 'test' } });
		await pass();
		expect(hidden.getBoundingClientRect().width).toBe(1);
		expect(said).toEqual(['page, polite: test']);
		target.remove();
	});

	it('says each change of its words, once', async () => {
		const { rerender } = await render(Announcements, { words: 'message 0' });
		await pass(150);
		await rerender({ words: 'message 1' });
		await pass(150);
		await rerender({ words: 'message 1', given: { title: 'Title' } });
		await pass(150);
		await rerender({ words: 'message 1 ' });
		await pass(150);
		expect(said).toEqual(['page, polite: message 0', 'page, polite: message 1']);
		await rerender({ mark: 'and more' });
		await pass(150);
		expect(said.slice(2)).toEqual(['page, polite: message 1 and more']);
	});

	it('says its label rather than its words', async () => {
		const given = { 'aria-label': '3 results' };
		const { rerender } = await render(Announcements, { words: '3', given });
		await pass(150);
		await rerender({ words: 'three' });
		await pass(150);
		expect(said).toEqual(['page, polite: 3 results']);
	});

	it('says only the last of the words that change while it waits', async () => {
		const { rerender } = await render(Announcements, { words: '1', given: { delayMs: 500 } });
		await pass(400);
		await rerender({ words: '2' });
		await pass(400);
		expect(said).toEqual([]);
		await pass(100);
		expect(said).toEqual(['page, polite: 2']);
	});

	it('waits only when it is polite', async () => {
		await render(Announcements, {
			words: 'test',
			given: { delayMs: 500, politeness: 'assertive' }
		});
		await pass();
		expect(said).toEqual(['page, assertive: test']);
	});

	it('says nothing once it is gone', async () => {
		const { rerender } = await render(Announcements, { words: 'test', given: { delayMs: 500 } });
		await rerender({ shown: false });
		await pass(1000);
		expect(said).toEqual([]);
	});

	it('says nothing of an element it no longer draws', async () => {
		const { container, rerender } = await render(Announcements, { words: 'test' });
		const drawn = container.firstElementChild!;
		await rerender({ shown: false });
		container.append(drawn);
		drawn.textContent = 'other';
		await pass(150);
		expect(said).toEqual(['page, polite: test']);
		drawn.remove();
	});

	it('says nothing as it comes to be seen, but for its next words', async () => {
		const { rerender } = await render(Announcements, {
			words: 'test',
			given: { style: 'display: none' }
		});
		await rerender({ given: { style: '' } });
		await pass(150);
		expect(said).toEqual([]);
		await rerender({ words: 'other' });
		await pass(150);
		expect(said).toEqual(['page, polite: other']);
	});
});

describe('Announce, beyond Primer', () => {
	it('says the same words again when they come back', async () => {
		addRegion();
		const { rerender } = await render(Announcements, { words: 'Saved' });
		await pass(150);
		await rerender({ words: '' });
		await pass(150);
		await rerender({ words: 'Saved' });
		await pass(150);
		// With a space after them, so that screen readers notice a change.
		expect(said).toEqual(['page, polite: Saved', 'page, polite: Saved\u00a0']);
	});

	it.each([
		['its words are gone', { words: '' }],
		['it is hidden', { given: { delayMs: 500, hidden: true } }]
	])('does not say what waits once %s', async (_, change) => {
		addRegion();
		const { rerender } = await render(Announcements, { words: 'Loading', given: { delayMs: 500 } });
		await pass(100);
		await rerender(change);
		await pass(1000);
		expect(said).toEqual([]);
	});

	it('is said on being shown again, if it is on being shown', async () => {
		addRegion();
		const { rerender } = await render(Announcements, { words: 'Saved', given: { hidden: true } });
		await rerender({ given: { hidden: false } });
		await pass(150);
		expect(said).toEqual(['page, polite: Saved']);
		await rerender({ given: { hidden: true, announceOnShow: false } });
		await rerender({ given: { hidden: false, announceOnShow: false } });
		await pass(150);
		expect(said).toHaveLength(1);
	});

	it('does not say what was there at first as something else changes', async () => {
		addRegion();
		const given = { announceOnShow: false };
		const { rerender } = await render(Announcements, { words: 'Ready', given });
		await rerender({ mark: '' });
		await pass(150);
		expect(said).toEqual([]);
		await rerender({ words: 'Done' });
		await pass(150);
		expect(said).toEqual(['page, polite: Done']);
	});

	it('goes on saying its changes once it is another element', async () => {
		addRegion();
		const { rerender } = await render(Announcements, { words: 'One' });
		await pass(150);
		await rerender({ given: { as: 'span' } });
		await pass(150);
		expect(said).toEqual(['page, polite: One']);
		await rerender({ words: 'Two' });
		await pass(150);
		await rerender({ words: 'Three', given: { as: 'div' } });
		await pass(150);
		expect(said.slice(1)).toEqual(['page, polite: Two', 'page, polite: Three']);
	});

	it.each([
		['polite', true],
		['assertive', true],
		['polite', false]
	] as const)('is said in the open dialog it is in (%s, modal: %s)', async (politeness, modal) => {
		addRegion();
		const dialog = openDialog(modal);
		addRegion(dialog);
		const props = { words: 'Saved', given: { politeness } };
		await render(Announcements, { target: dialog, props });
		await pass();
		expect(said).toEqual([`dialog, ${politeness}: Saved`]);
		expect(regions()).toHaveLength(2);
	});

	it('is said once a page the server drew is hydrated', async () => {
		addRegion();
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const drawn = target.querySelector('[data-testid]');
		const app = hydrate(Announcements, { target, props: { words: 'Saved' } });
		await pass();
		expect(target.querySelector('[data-testid]')).toBe(drawn);
		expect(said).toEqual(['page, polite: Saved']);
		await unmountApp(app);
		target.remove();
	});
});

describe('AriaStatus', () => {
	const kind = 'AriaStatus';
	beforeEach(() => void addRegion());

	it('should not announce on show by default', async () => {
		await render(Announcements, { kind, words: 'test' });
		await pass(150);
		expect(said).toEqual([]);
	});

	it('should have a default politeness of `polite`', async () => {
		await render(Announcements, {
			kind,
			words: 'test',
			given: { announceOnShow: true, politeness: 'assertive' }
		});
		await pass();
		expect(said).toEqual(['page, polite: test']);
	});

	it('should announce on content change', async () => {
		const { rerender } = await render(Announcements, { kind, words: 'default message' });
		await rerender({ words: 'updated message' });
		await pass();
		expect(said).toEqual(['page, polite: updated message']);
	});

	it('should pass additional props to the container element, named by `as`', async () => {
		const { container } = await render(Announcements, {
			kind,
			words: 'test',
			given: { as: 'span', class: 'mine' }
		});
		expect(withoutComments(container.firstElementChild!.outerHTML)).toBe(
			'<span data-testid="container" class="mine">test</span>'
		);
	});

	it('should update live-region element when AriaStatus goes from empty to populated', async () => {
		const { rerender } = await render(Announcements, { kind });
		await pass();
		expect(said).toEqual([]);
		await rerender({ words: 'Export completed' });
		await pass();
		expect(said).toEqual(['page, polite: Export completed']);
	});
});

describe('AriaAlert', () => {
	const kind = 'AriaAlert';
	beforeEach(() => void addRegion());

	it('should have a default politeness of `assertive`, and announce on show', async () => {
		await render(Announcements, { kind, words: 'test', given: { politeness: 'polite' } });
		await pass();
		expect(said).toEqual(['page, assertive: test']);
	});

	it('should not announce on show if told not to', async () => {
		await render(Announcements, { kind, words: 'test', given: { announceOnShow: false } });
		await pass(150);
		expect(said).toEqual([]);
	});

	it('should pass additional props to the container element, named by `as`', async () => {
		const { container } = await render(Announcements, {
			kind,
			words: 'test',
			given: { as: 'span', class: 'mine' }
		});
		expect(withoutComments(container.firstElementChild!.outerHTML)).toBe(
			'<span data-testid="container" class="mine">test</span>'
		);
	});

	it('should update live-region element when AriaAlert goes from empty to populated', async () => {
		const { rerender } = await render(Announcements, { kind });
		await pass();
		expect(said).toEqual([]);
		await rerender({ words: 'Failed to export data!' });
		await pass();
		expect(said).toEqual(['page, assertive: Failed to export data!']);
	});
});

describe('The live region', () => {
	// The one made, heard from as soon as it is there.
	const made = () => {
		const [region] = regions();
		listen(region);
		return region;
	};

	it('is made where the page has none, and given time to be noticed', async () => {
		await render(Announcements, { words: 'Saved' });
		const region = made();
		expect(region.parentElement).toBe(document.body);
		await pass(149);
		expect(said).toEqual([]);
		await pass(1);
		expect(said).toEqual(['page, polite: Saved']);
		expect(regions()).toEqual([region]);
	});

	it('is not made until there is something to say', async () => {
		await render(Announcements, { words: ['', ' '] });
		await pass(150);
		expect(regions()).toEqual([]);
	});

	it('is as Primer makes it, but for its styles, which no style element holds', async () => {
		await render(Announcements, { words: 'Saved' });
		const root = made().shadowRoot!;
		const [, styles, markup] = /<style>(.*)<\/style>(.*)/s.exec(templateContent)!;
		expect(root.innerHTML).toBe(markup.replaceAll('\n', ''));
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(styles);
		const rules = (sheets: CSSStyleSheet[]) =>
			sheets.flatMap(({ cssRules }) => [...cssRules].map(({ cssText }) => cssText));
		expect(rules(root.adoptedStyleSheets)).toEqual(rules([sheet]));
		expect(rules([sheet])).toHaveLength(1);
	});

	it.each(['ltr', 'rtl'])('is not seen, nor makes the page any larger (%s)', async (dir) => {
		const page = document.documentElement;
		page.dir = dir;
		const size = () => [page.scrollWidth, page.scrollHeight];
		await render(Announcements, { words: 'Saved '.repeat(500), given: { style: 'height: 0' } });
		const region = made();
		region.remove();
		const before = size();
		document.body.append(region);
		await pass(150);
		expect(said).toHaveLength(1);
		expect(size()).toEqual(before);
		const { width, height } = region.getBoundingClientRect();
		expect([Math.round(width), Math.round(height)]).toEqual([1, 1]);
		expect(getComputedStyle(region).clipPath).toBe('inset(50%)');
	});

	it('says in order what is said while it is new', async () => {
		await render(Announcements, { kind: 'AriaAlert', words: ['First', 'Second'] });
		made();
		await pass(1000);
		expect(said).toEqual(['page, assertive: First', 'page, assertive: Second']);
	});

	it('is given its time though another is made', async () => {
		await render(Announcements, { words: 'Saving' });
		made();
		await pass(100);
		const dialog = openDialog();
		const props = { kind: 'AriaAlert' as const, words: 'Failed' };
		const { rerender } = await render(Announcements, { target: dialog, props });
		listen(dialog.querySelector('live-region')!);
		await pass(100);
		await rerender({ words: 'Failed again' });
		await pass(49);
		expect(said).toEqual([]);
		await pass(1);
		expect(said).toEqual(['page, polite: Saving', 'dialog, assertive: Failed again']);
	});

	it('does not say what is taken back while it is new, or after', async () => {
		const { rerender } = await render(Announcements, { words: 'Saving' });
		made();
		await pass(100);
		await rerender({ words: 'Saved', given: { delayMs: 500 } });
		await pass(200);
		await rerender({ shown: false });
		await pass(1000);
		expect(said).toEqual([]);
	});

	it('is the page’s own, where it has one', async () => {
		const region = addRegion();
		await render(Announcements, { words: 'Saved' });
		await pass();
		expect(said).toEqual(['page, polite: Saved']);
		expect(regions()).toEqual([region]);
	});

	it('is made in an open dialog that has none, and in the page if that closes', async () => {
		const dialog = openDialog();
		await render(Announcements, { target: dialog, props: { words: 'Saved' } });
		const region = made();
		expect(region.parentElement).toBe(dialog);
		dialog.close();
		await pass(150);
		const inPage = regions().find((other) => other !== region)!;
		expect(inPage.parentElement).toBe(document.body);
		expect(inPage.shadowRoot!.querySelector('style')).toBeNull();
		listen(inPage);
		await pass(150);
		expect(said).toEqual(['page, polite: Saved']);
	});

	it('is not one in a closed dialog', async () => {
		const dialog = openDialog();
		addRegion(dialog);
		dialog.close();
		await render(Announcements, { words: 'Saved' });
		const inPage = regions().find((region) => region.parentElement === document.body)!;
		expect(inPage.shadowRoot!.querySelector('style')).toBeNull();
		listen(inPage);
		await pass(150);
		expect(said).toEqual(['page, polite: Saved']);
	});
});
