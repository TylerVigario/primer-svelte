// @primer/react 38.50.0's own tests of Banner (packages/react/src/Banner/Banner.test.tsx), its markup and
// styles beside Primer's, and tests of where it departs from Primer and of what Svelte adds.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { LiveRegionElement } from '@primer/live-region-element';
import { createRawSnippet, hydrate, unmount } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import {
	asDrawn,
	asPorted,
	banners,
	primerMarkup,
	type BannerCase
} from '../../testing/BannerMarkup.js';
import primerStyles from '../../testing/BannerPrimer.css?raw';
import serverMarkup from '../../testing/Banner.server.txt?raw';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import type { AnyComponent } from '../../testing/AnyComponent.js';
import RefOf from '../RefOf.test.svelte';
import BannerCaseTest from './BannerCase.test.svelte';
import BannerPage from './BannerPage.test.svelte';
import BannerTitled from './BannerTitled.test.svelte';
import { Banner } from './index.js';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];
const title = 'Storage is almost full';

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = `* { box-sizing: border-box; } body { margin: 0; } .around { position: relative; } ${buttonStyles} ${primerStyles}`;
	added.push(style);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('dir');
});

const frames = async (count = 3) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};
const find = (part: string, from: ParentNode = document) =>
	from.querySelector<HTMLElement>(`[data-component="${part}"]`)!;
const banner = () => find('Banner');
const region = (name: string) => page.getByRole('region', { name, exact: true });
const button = (name: string) => page.getByRole('button', { name, exact: true });
/** Which of the two groups of actions is shown. */
const shown = (from: ParentNode = document) =>
	[...from.querySelectorAll<HTMLElement>('[data-primary-action]')]
		.filter((group) => group.checkVisibility())
		.map((group) => group.dataset.primaryAction)
		.join(' and ');

/** Primer's own markup, drawn beside the port's. */
function drawPrimer(name: string) {
	const beside = document.querySelector('.around')!.cloneNode() as HTMLElement;
	beside.innerHTML = primerMarkup[name];
	document.body.append(beside);
	added.push(beside);
	return beside;
}

describe('Banner, as Primer draws it', () => {
	it.each(Object.keys(banners))('%s', async (name) => {
		await render(BannerCaseTest, banners[name]);
		expect(asDrawn(banner().outerHTML)).toBe(asPorted(primerMarkup[name]));
	});

	/** Compares the style of each part of the banner with that of Primer's beside it. */
	function compareStyles(beside: Element) {
		const parts = (from: Element) => [
			from,
			...from.querySelectorAll(
				'[data-component^="Banner."], [class*="BannerContainer"], [data-primary-action], [data-component="IconButton"], svg, [class*="VisuallyHidden"]'
			)
		];
		const [own, theirs] = [parts(banner()), parts(find('Banner', beside))];
		expect(own.length).toBe(theirs.length);

		for (const [index, part] of own.entries()) {
			const [its, primers] = [part, theirs[index]].map((element) => getComputedStyle(element));
			for (const property of its) {
				// Long words break in the port's.
				if (property === 'overflow-wrap') continue;
				// ButtonBase's follows the direction of the text.
				if (property === 'text-align' && its.textAlign === 'start') continue;
				expect(its.getPropertyValue(property), `${part.getAttribute('class')} ${property}`).toBe(
					primers.getPropertyValue(property)
				);
			}
		}
	}

	it.each(Object.keys(banners))('%s, in its styles', async (name) => {
		await render(BannerCaseTest, banners[name]);
		compareStyles(drawPrimer(name));
	});

	it.each(['inline', 'inline, dismissible'])('%s, in a narrow window', async (name) => {
		await page.viewport(767, 720);
		await render(BannerCaseTest, banners[name]);
		compareStyles(drawPrimer(name));
	});

	it.each([
		'two actions',
		'two actions, dismissible',
		'two actions, its title hidden',
		'two actions, its title hidden, dismissible',
		'inline',
		'stacked'
	])('%s, at each width', async (name) => {
		await render(BannerCaseTest, banners[name]);
		const beside = drawPrimer(name);
		const around = document.querySelector<HTMLElement>('.around')!;

		for (const viewport of [767, 1000]) {
			await page.viewport(viewport, 720);
			for (const width of [320, 499, 500, 517, 518, 519, 700]) {
				for (const element of [around, beside]) element.style.width = `${width}px`;
				expect(shown(around), `${width} of ${viewport}`).toMatch(/^(trailing|leading)$/);
				expect(shown(around), `${width} of ${viewport}`).toBe(shown(beside));
			}
		}
	});
});

describe("Banner, in Primer's own tests", () => {
	const draw = (given: BannerCase & { ondismiss?: () => void }) => render(BannerCaseTest, given);

	it('is a region with a heading, which names it', async () => {
		await render(Banner, { title });
		await expect.element(region(title)).toHaveAttribute('aria-labelledby');
		await expect.element(region(title)).not.toHaveAttribute('aria-label');
		await expect.element(page.getByRole('heading', { name: title, level: 2 })).toBeVisible();
	});

	it.each(['critical', 'info', 'success', 'upsell', 'warning'] as const)(
		'is named by its title and can be dismissed as %s',
		async (variant) => {
			await render(Banner, { title, variant, onDismiss: () => {} });
			await expect.element(region(title)).toHaveAttribute('aria-labelledby');
			await expect.element(button('Dismiss banner')).toBeVisible();
		}
	);

	it('is named by an aria-label instead', async () => {
		await render(Banner, { title, 'aria-label': 'Storage' });
		await expect.element(region('Storage')).not.toHaveAttribute('aria-labelledby');
	});

	it('is named by an aria-labelledby before an aria-label', async () => {
		await render(BannerTitled, {
			titles: [{ id: 'mine' }],
			own: { 'aria-label': 'Storage', 'aria-labelledby': 'mine' }
		});
		await expect.element(region(title)).toHaveAttribute('aria-labelledby', 'mine');
		await expect.element(region(title)).not.toHaveAttribute('aria-label');
	});

	it('is named by a Banner.Title', async () => {
		await render(BannerTitled);
		const heading = page.getByRole('heading', { name: title, level: 2 }).element();
		expect(heading.id).not.toBe('');
		await expect.element(region(title)).toHaveAttribute('aria-labelledby', heading.id);
	});

	it('has its title as any heading below an h1', async () => {
		const levels = [2, 3, 4, 5, 6] as const;
		await render(BannerTitled, {
			titles: levels.map((level) => ({ as: `h${level}` as const, text: `Level ${level}` }))
		});
		for (const level of levels) {
			await expect
				.element(page.getByRole('heading', { level, name: `Level ${level}` }))
				.toBeInTheDocument();
		}
	});

	it('throws without a title', async () => {
		await expect(render(Banner)).rejects.toThrow(
			'Expected a title to be provided to the <Banner> component with the `title` prop or through `<Banner.Title>` but no title was found'
		);
	});

	it('runs its actions', async () => {
		const [buy, later] = [vi.fn(), vi.fn()];
		await draw({
			own: { title },
			primary: 'Buy',
			secondary: 'Later',
			primaryProps: { onclick: buy },
			secondaryProps: { onclick: later }
		});
		for (const name of ['Buy', 'Later']) {
			const all = page.getByRole('button', { name, includeHidden: true });
			expect(all.elements()).toHaveLength(2);
			await userEvent.click(button(name));
		}
		expect(buy).toHaveBeenCalledOnce();
		expect(later).toHaveBeenCalledOnce();
	});

	it('is dismissed by a click, Enter and the space bar', async () => {
		const ondismiss = vi.fn();
		await draw({ own: { title }, dismiss: true, ondismiss });
		await userEvent.click(button('Dismiss banner'));
		expect(ondismiss).toHaveBeenCalledTimes(1);
		button('Dismiss banner').element().focus();
		await userEvent.keyboard('{Enter}');
		expect(ondismiss).toHaveBeenCalledTimes(2);
		await userEvent.keyboard(' ');
		expect(ondismiss).toHaveBeenCalledTimes(3);
	});

	it('takes an icon of its own as info and upsell only', async () => {
		const leadingVisual = createRawSnippet(() => ({
			render: () => '<svg data-testid="visual" aria-hidden="true"></svg>'
		}));
		const { rerender } = await render(Banner, { title, leadingVisual });
		const has = () => page.getByTestId('visual').elements().length;
		expect(has()).toBe(1);
		for (const variant of ['upsell', 'critical', 'success', 'warning'] as const) {
			await rerender({ variant });
			expect(has(), variant).toBe(variant === 'upsell' ? 1 : 0);
			expect(find('Banner.Icon').querySelectorAll('svg')).toHaveLength(1);
		}
	});

	it('gives an icon of its own the color of the banner', async () => {
		const leadingVisual = createRawSnippet(() => ({ render: () => '<svg fill="red"></svg>' }));
		await render(Banner, { title, leadingVisual });
		const { color, fill } = getComputedStyle(find('Banner.Icon').querySelector('svg')!);
		expect(fill).toBe(color);
	});

	it('wraps long actions in a narrow banner', async () => {
		await draw({
			own: { title, actionsLayout: 'stacked' },
			primary: 'Add branch ruleset',
			secondary: 'Add classic branch protection rule',
			width: 280
		});
		const group = document.querySelector('[data-primary-action="leading"]')!;
		const [first, second] = group.querySelectorAll('button');
		expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
		expect(second.getBoundingClientRect().top).toBeGreaterThan(first.getBoundingClientRect().top);
	});

	it('keeps actions beside a long description in one row', async () => {
		await draw({
			own: { title, description: 'Repository rules protect your branches. '.repeat(5) },
			primary: 'Add branch ruleset',
			secondary: 'Add classic rule',
			width: 560
		});
		const group = document.querySelector('[data-primary-action="trailing"]')!;
		const [first, second] = [...group.querySelectorAll('button')].map((action) =>
			Math.round(action.getBoundingClientRect().top)
		);
		expect(shown()).toBe('trailing');
		expect(first).toBe(second);
	});
});

describe('Banner, where it departs from Primer', () => {
	type Refs = Record<'banner' | 'primary' | 'secondary', HTMLElement | null | undefined>;

	/** A page whose refs, focus and ids are asked for once it has settled. */
	async function open(props: Record<string, unknown> = {}) {
		let refs = {} as Refs;
		const drawn = await render(BannerPage, {
			told: (now: unknown) => (refs = now as Refs),
			...props
		});
		await frames();
		return {
			refs: () => refs,
			change: async (next: Record<string, unknown>) => {
				await drawn.rerender(next);
				await frames();
			}
		};
	}
	const group = (element?: HTMLElement | null) =>
		element?.closest<HTMLElement>('[data-primary-action]')?.dataset.primaryAction;

	it('can be given the focus as it comes onto the page', async () => {
		const focus = vi.fn((element: HTMLElement) => element.focus());
		const { rerender } = await render(Banner, { title, [createAttachmentKey()]: focus });
		await expect.element(region(title)).toHaveFocus();
		await rerender({ title: 'Storage is full' });
		expect(focus).toHaveBeenCalledOnce();
	});

	it('gives the buttons that are shown as the refs of its actions', async () => {
		const { refs, change } = await open();
		for (const [width, name] of [
			[700, 'trailing'],
			[400, 'leading'],
			[700, 'trailing']
		] as const) {
			await change({ width });
			expect(shown()).toBe(name);
			expect([refs().primary, refs().secondary].map(group)).toEqual([name, name]);
			expect(refs().primary?.textContent.trim()).toBe('Buy');
			expect(refs().secondary?.textContent.trim()).toBe('Later');
		}
		expect(refs().banner).toBe(banner());
		await change({ isThere: false });
		expect(refs()).toEqual({ banner: null, primary: null, secondary: null });
	});

	it.each([700, 400])('has the ref at once, %s pixels wide', async (width) => {
		await open({ width, focusAtOnce: true });
		await expect.element(button('Buy')).toHaveFocus();
	});

	it('has a ref where it is out of sight, and the one shown once it is not', async () => {
		const { refs, change } = await open({ width: 400, isHidden: true });
		expect(refs().primary?.textContent.trim()).toBe('Buy');
		await change({ isHidden: false });
		expect(group(refs().primary)).toBe('leading');
	});

	it('gives the button drawn anew as the ref', async () => {
		const { refs, change } = await open();
		const first = refs().primary;
		await change({ primary: { loading: true } });
		expect(refs().primary).not.toBe(first);
		expect(refs().primary?.isConnected).toBe(true);
		expect(refs().primary?.checkVisibility()).toBe(true);
		await change({ hasPrimary: false });
		expect(refs().primary).toBeNull();
	});

	it.each([Banner.PrimaryAction, Banner.SecondaryAction])(
		'hands an action to a function binding once',
		async (component) => {
			const set = vi.fn();
			await render(RefOf, { component: component as AnyComponent, set });
			await frames();
			expect(set.mock.calls).toEqual([[document.querySelector('[data-component^="Banner."]')]]);
		}
	);

	it('keeps the ref of an action that comes before the one it replaces has faded', async () => {
		const { refs, change } = await open({ isFading: true });
		expect(refs().primary?.textContent.trim()).toBe('Buying');
		await change({ isFading: false });
		expect(document.body.textContent).toContain('Buying');
		for (const fading of document.getAnimations()) fading.finish();
		await expect.poll(() => document.body.textContent).not.toContain('Buying');
		await frames();
		expect(refs().primary?.textContent.trim()).toBe('Buy');
	});

	it('has the ref of an action that comes back out of sight', async () => {
		const { refs, change } = await open();
		await change({ hasPrimary: false });
		expect(refs().primary).toBeNull();
		await change({ hasPrimary: true, isHidden: true });
		expect(refs().primary?.isConnected).toBe(true);
	});

	it('has the id of an action on the page once, on the button that is shown', async () => {
		const { change } = await open();
		for (const width of [700, 400, 700]) {
			await change({ width });
			for (const id of ['buy', 'later']) {
				const all = document.querySelectorAll(`[id="${id}"]`);
				expect(all).toHaveLength(1);
				expect(all[0].checkVisibility()).toBe(true);
			}
		}
	});

	it('keeps the focus on an action as the other button for it is shown', async () => {
		const { change } = await open();
		button('Later').element().focus();
		for (const width of [400, 700, 400]) {
			await change({ width });
			await expect.element(button('Later')).toHaveFocus();
		}
	});

	it('leaves the focus where the user has moved it', async () => {
		const { change } = await open();
		button('Buy').element().focus();
		button('After').element().focus();
		await change({ width: 400 });
		await expect.element(button('After')).toHaveFocus();

		button('Buy').element().focus();
		button('Buy').element().blur();
		await change({ width: 700 });
		expect(document.activeElement).toBe(document.body);
	});

	/** Makes the banner narrow, and has the page laid out at once, before the banner hears of it. */
	function narrow() {
		banner().parentElement!.style.width = '400px';
		expect(shown()).toBe('leading');
	}

	it('keeps the focus where the browser has taken it from the button already', async () => {
		await open();
		button('Later').element().focus();
		const later = document.activeElement as HTMLElement;
		narrow();
		later.blur();
		await frames();
		await expect.element(button('Later')).toHaveFocus();
	});

	it('leaves the focus where the app moves it as the banner gets narrower', async () => {
		const { change } = await open();
		button('Buy').element().focus();
		narrow();
		button('After').element().focus();
		await frames();
		await expect.element(button('After')).toHaveFocus();
		// Nor is it taken later, when nothing has it.
		button('After').element().blur();
		await change({ width: 720 });
		await change({ width: 400 });
		expect(document.activeElement).toBe(document.body);
	});

	it('leaves the focus where the app moves it once the browser has taken it', async () => {
		await open();
		button('Buy').element().focus();
		const buy = document.activeElement as HTMLElement;
		narrow();
		buy.blur();
		button('After').element().focus();
		await frames();
		await expect.element(button('After')).toHaveFocus();
	});

	it("doesn't take the focus for an action that comes back, where the browser hasn't said it lost it", async () => {
		const { change } = await open();
		button('Buy').element().focus();
		// Safari doesn't say so of an element that goes.
		const hush = (event: Event) => event.stopImmediatePropagation();
		window.addEventListener('focusout', hush, true);
		await change({ hasPrimary: false });
		window.removeEventListener('focusout', hush, true);
		await change({ hasPrimary: true });
		expect(document.activeElement).toBe(document.body);
	});

	it("doesn't take the focus as it, or an action, comes back", async () => {
		const { change } = await open();
		button('Buy').element().focus();
		await change({ isHidden: true });
		(document.activeElement as HTMLElement).blur();
		await change({ isHidden: false });
		expect(document.activeElement).toBe(document.body);

		button('Buy').element().focus();
		await change({ hasPrimary: false });
		await change({ hasPrimary: true });
		expect(document.activeElement).toBe(document.body);
	});

	it('says once that an action is loading', async () => {
		vi.useFakeTimers();
		const say = vi.spyOn(LiveRegionElement.prototype, 'announceFromElement');
		const { rerender } = await render(BannerPage, { primary: { loading: false } });
		await rerender({ primary: { loading: true } });
		await vi.advanceTimersByTimeAsync(1000);
		expect(say.mock.calls.map(([element]) => element.textContent)).toEqual(['Loading']);
		expect(document.querySelectorAll('live-region')).toHaveLength(1);
	});

	it('is named by a Banner.Title with its own id', async () => {
		const { rerender } = await render(BannerTitled, { titles: [{ id: 'mine' }] });
		await expect.element(region(title)).toHaveAttribute('aria-labelledby', 'mine');
		await rerender({ titles: [{ id: 'another' }] });
		await expect.element(region(title)).toHaveAttribute('aria-labelledby', 'another');
		await rerender({ titles: [{}] });
		const { id } = page.getByRole('heading', { name: title }).element();
		expect(id).not.toMatch(/^(mine|another)?$/);
		await expect.element(region(title)).toHaveAttribute('aria-labelledby', id);
	});

	it('hides a Banner.Title too', async () => {
		const { rerender } = await render(BannerTitled, { own: { hideTitle: true } });
		await expect.element(region(title)).toBeInTheDocument();
		const box = () => find('Banner.Title').parentElement!.getBoundingClientRect();
		expect(box().width).toBe(1);
		await rerender({ own: { hideTitle: false } });
		expect(box().width).toBeGreaterThan(100);
	});

	it.each([
		{ width: 320, actionsLayout: 'default' },
		{ width: 600, actionsLayout: 'default' },
		{ width: 600, actionsLayout: 'inline' },
		{ width: 320, actionsLayout: 'stacked' }
	] as const)('breaks a long word, $width pixels wide, $actionsLayout', async (given) => {
		const { width, actionsLayout } = given;
		const address = `https://example.com/${'a'.repeat(160)}`;
		await render(BannerCaseTest, {
			own: { title: address, description: address, actionsLayout },
			primary: 'Buy',
			dismiss: true,
			width
		});
		expect(banner().scrollWidth).toBeLessThanOrEqual(banner().clientWidth);
		const content = find('Banner.Content');
		expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
	});
});

describe('Banner, in right-to-left text', () => {
	it('has its icon at the right, and its actions and dismiss button at the left', async () => {
		document.documentElement.dir = 'rtl';
		await render(BannerCaseTest, {
			own: { title, hideTitle: true, description: 'Buy more.' },
			primary: 'Buy',
			secondary: 'Later',
			dismiss: true,
			width: 700
		});
		const parts = [
			find('Banner.Icon'),
			find('Banner.Content'),
			button('Later').element(),
			button('Buy').element(),
			button('Dismiss banner').element()
		].map((part) => part.getBoundingClientRect());
		for (const [index, part] of parts.slice(1).entries()) {
			expect(Math.round(part.right)).toBeLessThanOrEqual(Math.round(parts[index].left));
		}
	});
});

describe('Banner, once the page hydrates', () => {
	it('takes over what the server has drawn', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const section = banner();
		const drawn = hydrate(BannerPage, { target, props: { width: 400 } });
		await frames();
		expect(banner()).toBe(section);
		await expect.element(region(title)).toBeInTheDocument();
		expect(document.getElementById('buy')?.checkVisibility()).toBe(true);
		await unmount(drawn);
	});
});
