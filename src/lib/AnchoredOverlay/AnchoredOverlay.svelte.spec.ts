// @primer/react 38.50.0's own tests (packages/react/src/AnchoredOverlay/AnchoredOverlay.test.tsx), but
// those of its CSS anchor positioning, which the port leaves out, and tests of the markup, and of where
// the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { FocusKeys } from '@primer/behaviors';
import { hydrate, tick, unmount as unmountApp, type Component } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asDrawnOverlay,
	asPortedOverlay,
	overlays,
	primerMarkup
} from '../../testing/AnchoredOverlayMarkup.js';
import type { AnyComponent } from '../../testing/AnyComponent.js';
import serverMarkup from '../../testing/AnchoredOverlay.server.txt?raw';
import RefOf from '../RefOf.test.svelte';
import AnchoredOverlay from './AnchoredOverlay.svelte';
import AnchoredOverlayCase from './AnchoredOverlayCase.test.svelte';
import AnchoredOverlayPage from './AnchoredOverlayPage.test.svelte';

// Its own type goes, as in ref.svelte.spec.ts.
const component = ((part: unknown) => part as AnyComponent)(AnchoredOverlay);

const theme = { colorMode: 'light', lightTheme: 'light' };

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = '* { box-sizing: border-box; } body { margin: 0; }';
	document.head.append(style);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.restoreAllMocks();
	cleanup();
	document.getElementById('page-style')?.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
	document.documentElement.removeAttribute('dir');
});

const frames = async (count = 4) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};

const button = (name: string) => page.getByRole('button', { name, exact: true });
const anchor = () => document.querySelector<HTMLElement>('[aria-haspopup]')!;
const overlay = () => document.querySelector<HTMLElement>('.Overlay');
const app = () => page.getByTestId('app').element().textContent;
/** Once it has its place, and has slid there. */
async function settled() {
	await frames(3);
	for (const animation of document.getAnimations())
		if (animation.effect!.getComputedTiming().endTime !== Infinity) animation.finish();
}
const box = (element: Element | null) => {
	const { left, top, right, bottom } = element!.getBoundingClientRect();
	return { left, top, right, bottom };
};
/** What the app was told, without the events. */
const gestures = (told: ReturnType<typeof vi.fn>) =>
	told.mock.calls.map(([what, how]: unknown[]) => `${what as string} ${how as string}`);
/** The middle of an element, for a click on one that is covered or disabled. */
const press = (element: Element, init: MouseEventInit = {}) => {
	for (const type of ['mousedown', 'mouseup', 'click'])
		element.dispatchEvent(
			new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, ...init })
		);
};

describe('AnchoredOverlay, as Primer draws it', () => {
	it.each(Object.keys(overlays))('%s', async (name) => {
		const { narrow, ...given } = overlays[name];
		if (narrow) await page.viewport(375, 720);
		await render(AnchoredOverlayCase, given);
		await frames();

		const anchor = document.querySelector('[data-anchor]')!.cloneNode() as Element;
		anchor.removeAttribute('style');
		const overlay = document.querySelector('.Overlay')?.cloneNode() as Element | undefined;
		overlay?.removeAttribute('data-focus-trap');

		const primer = primerMarkup[name];
		expect(asDrawnOverlay(anchor.outerHTML)).toBe(asPortedOverlay(primer.anchor));
		expect(overlay ? asDrawnOverlay(overlay.outerHTML) : null).toBe(
			primer.overlay && asPortedOverlay(primer.overlay)
		);
	});
});

describe('AnchoredOverlay, opened and closed', () => {
	it('opens and closes with a click on its anchor', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told });
		expect(overlay()).toBeNull();
		expect(anchor()).toHaveAttribute('aria-expanded', 'false');

		await button('Open').click();
		await settled();
		await expect.element(page.getByRole('dialog', { name: 'Example' })).toBeVisible();
		expect(anchor()).toHaveAttribute('aria-expanded', 'true');
		expect(app()).toBe('true');

		await button('Open').click();
		expect(overlay()).toBeNull();
		expect(anchor()).toHaveAttribute('aria-expanded', 'false');
		expect(app()).toBe('false');
		expect(gestures(told)).toEqual(['open anchor-click', 'close anchor-click']);
	});

	it.each([
		['{ArrowDown}', 'ArrowDown'],
		['{ArrowUp}', 'ArrowUp'],
		['{Enter}', 'Enter'],
		[' ', ' ']
	])('opens with the key %s on its anchor', async (typed, key) => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told });
		anchor().focus();
		await userEvent.keyboard(typed);
		await settled();

		expect(overlay()).not.toBeNull();
		// Once, and not again with the click that a key gives a button.
		expect(told.mock.calls).toEqual([
			['open', 'anchor-key-press', expect.objectContaining({ type: 'keydown', key })]
		]);
		const [[, , event]] = told.mock.calls as [[string, string, KeyboardEvent]];
		expect(event.defaultPrevented).toBe(true);
	});

	it('leaves the other keys on its anchor alone', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told });
		anchor().focus();
		for (const key of ['a', 'Escape', 'Home', 'ArrowRight', 'Tab']) {
			const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
			anchor().dispatchEvent(event);
			expect(event.defaultPrevented).toBe(false);
		}
		await settled();
		expect(overlay()).toBeNull();
		expect(told).not.toHaveBeenCalled();
	});

	it('leaves the keys on its anchor alone while it is open', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told, open: true });
		await settled();
		const event = new KeyboardEvent('keydown', {
			key: 'ArrowDown',
			bubbles: true,
			cancelable: true
		});
		anchor().dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
		expect(told).not.toHaveBeenCalled();
	});

	it('leaves alone an event that something else has handled, and a click of another button', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told });
		const handled = (event: Event) => event.preventDefault();
		anchor().addEventListener('click', handled, { capture: true });
		anchor().addEventListener('keydown', handled, { capture: true });
		press(anchor());
		anchor().dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
		);
		anchor().removeEventListener('click', handled, { capture: true });
		press(anchor(), { button: 2 });
		await settled();
		expect(overlay()).toBeNull();
		expect(told).not.toHaveBeenCalled();
	});

	it.each([{ loading: true }, { 'aria-disabled': true }])(
		"doesn't open from an anchor that is %o",
		async (given) => {
			const told = vi.fn();
			await render(AnchoredOverlayPage, { told, button: given });
			expect(anchor()).toHaveAttribute('aria-disabled', 'true');
			press(anchor());
			anchor().focus();
			await userEvent.keyboard('{Enter}{ArrowDown}');
			await settled();
			expect(overlay()).toBeNull();
			expect(told).not.toHaveBeenCalled();
		}
	);

	it('closes from an anchor that is disabled meanwhile', async () => {
		const { rerender } = await render(AnchoredOverlayPage, { open: true });
		await rerender({ button: { 'aria-disabled': true } });
		press(anchor());
		await frames();
		expect(overlay()).toBeNull();
	});

	it('closes with Escape, and with a click outside', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told });
		await button('Open').click();
		await settled();
		await userEvent.keyboard('{Escape}');
		expect(overlay()).toBeNull();

		await button('Open').click();
		await settled();
		await button('outside').click();
		expect(overlay()).toBeNull();
		expect(app()).toBe('false');
		expect(gestures(told)).toEqual([
			'open anchor-click',
			'close escape',
			'open anchor-click',
			'close click-outside'
		]);
	});

	it('stays open with a click inside, or on an element the app has it ignore', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { told, open: true, ignoresOutside: true });
		await settled();
		await button('Two').click();
		await button('outside').click();
		expect(overlay()).not.toBeNull();
		expect(told).not.toHaveBeenCalled();

		// Which leaves the anchor one that is no click outside.
		await button('Open').click();
		expect(overlay()).toBeNull();
		expect(gestures(told)).toEqual(['close anchor-click']);
	});

	it('takes an onClickOutside and an onEscape of the app in place of closing', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, {
			told,
			open: true,
			given: {
				overlayProps: {
					onClickOutside: () => void told('mine', 'click'),
					onEscape: () => void told('mine', 'key')
				}
			}
		});
		await settled();
		await button('outside').click();
		await userEvent.keyboard('{Escape}');
		expect(overlay()).not.toBeNull();
		expect(gestures(told)).toEqual(['mine click', 'mine key']);
	});
});

describe("AnchoredOverlay's open", () => {
	it.each(['bind', 'callbacks', 'functions', 'alone'] as const)(
		'follows what someone does, held by the app as %s',
		async (way) => {
			const told = vi.fn();
			const { rerender } = await render(AnchoredOverlayPage, {
				way,
				told,
				place: absolute(400, 100)
			});
			for (let time = 0; time < 2; time++) {
				await button('Open').click();
				await settled();
				expect(overlay()).not.toBeNull();
				if (way !== 'alone') expect(app()).toBe('true');
				// Whatever else changes.
				await rerender({ given: { width: time ? 'small' : 'medium' } });
				await frames();
				expect(overlay()).toHaveAttribute(`data-width-${time ? 'small' : 'medium'}`);
				await page.viewport(1000, 720 - time);
				await settled();
				expect(beside()).toMatchObject({ left: 0, below: 4 });

				await userEvent.keyboard('{Escape}');
				expect(overlay()).toBeNull();
				expect(anchor()).toHaveFocus();
				await rerender({ given: {} });
				await frames();
				expect(overlay()).toBeNull();
			}
			expect(told).toHaveBeenCalledTimes(4);
		}
	);

	it.each(['bind', 'callbacks', 'functions'] as const)(
		'follows the app, which holds it as %s',
		async (way) => {
			const told = vi.fn();
			const { rerender } = await render(AnchoredOverlayPage, { way, told, open: true });
			await settled();
			expect(overlay()).not.toBeNull();
			await rerender({ open: false });
			expect(overlay()).toBeNull();
			await rerender({ open: true });
			await settled();
			expect(overlay()).not.toBeNull();
			expect(anchor()).toHaveAttribute('aria-expanded', 'true');
			expect(told).not.toHaveBeenCalled();
		}
	);

	it('stays as it is where the app refuses', async () => {
		const { rerender } = await render(AnchoredOverlayPage, { way: 'functions', refuses: true });
		await button('Open').click();
		await settled();
		expect(overlay()).toBeNull();

		await rerender({ open: true });
		await settled();
		await userEvent.keyboard('{Escape}');
		await frames();
		expect(overlay()).not.toBeNull();
		expect(anchor()).toHaveAttribute('aria-expanded', 'true');
	});

	it('is set before the app is told, which can then set it back', async () => {
		const seen: unknown[] = [];
		const { rerender } = await render(AnchoredOverlayPage, {
			told: (what) => seen.push([what, app()])
		});
		await button('Open').click();
		await settled();
		await rerender({
			told: () => void rerender({ open: true })
		});
		await userEvent.keyboard('{Escape}');
		await settled();
		expect(overlay()).not.toBeNull();
		expect(app()).toBe('true');
	});
});

const absolute = (left: number, top: number, more = '') =>
	`position: absolute; left: ${left}px; top: ${top}px; ${more}`;
/** Where the overlay is beside its anchor: from its left, its top and its right edge to the anchor's. */
const beside = () => {
	const [from, to] = [box(overlay()), box(anchor())];
	return {
		left: Math.round(from.left - to.left),
		right: Math.round(from.right - to.right),
		below: Math.round(from.top - to.bottom),
		above: Math.round(to.top - from.bottom)
	};
};

describe("AnchoredOverlay's place", () => {
	it('follows its anchor as the page scrolls', async () => {
		await render(AnchoredOverlayPage, { open: true, above: 300, place: 'height: 2000px' });
		await settled();
		expect(beside()).toMatchObject({ left: 0, below: 4 });
		window.scrollTo(0, 150);
		await settled();
		expect(box(anchor()).top).toBeLessThan(200);
		expect(beside()).toMatchObject({ left: 0, below: 4 });
	});

	it('follows its anchor as what it is in scrolls', async () => {
		await render(AnchoredOverlayPage, {
			open: true,
			place: 'height: 200px; overflow: auto',
			button: { style: 'margin: 100px 0 400px' }
		});
		await settled();
		const { top } = box(overlay());
		anchor().parentElement!.scrollTop = 60;
		await settled();
		expect(box(overlay()).top).toBe(top - 60);
		expect(beside()).toMatchObject({ left: 0, below: 4 });
	});

	it('follows its anchor as what is above it grows', async () => {
		const { rerender } = await render(AnchoredOverlayPage, { open: true, above: 20 });
		await settled();
		const { top } = box(overlay());
		await rerender({ above: 120 });
		await settled();
		expect(box(overlay()).top).toBe(top + 100);
		expect(beside()).toMatchObject({ left: 0, below: 4 });
	});

	it('follows its anchor as it grows', async () => {
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 100),
			given: { align: 'end' }
		});
		await settled();
		expect(beside()).toMatchObject({ right: 0, below: 4 });
		const { right } = box(anchor());
		await rerender({ label: 'Open the filters of this list' });
		await settled();
		expect(box(anchor()).right).toBeGreaterThan(right + 50);
		expect(beside()).toMatchObject({ right: 0, below: 4 });
	});

	it('keeps to its anchor as it grows itself', async () => {
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 400),
			given: { side: 'outside-top', align: 'center' }
		});
		await settled();
		expect(beside().above).toBe(4);
		await rerender({ size: [300, 160] });
		await settled();
		const { left, right, above } = beside();
		expect(above).toBe(4);
		expect(Math.abs(left + right)).toBeLessThanOrEqual(1);
	});

	it('takes another side as the window has no room for this one, in height only too', async () => {
		await render(AnchoredOverlayPage, { open: true, place: absolute(400, 300) });
		await settled();
		expect(beside().below).toBe(4);
		await page.viewport(1000, 380);
		await settled();
		expect(beside().above).toBe(4);
		expect(overlay()).toHaveAttribute('data-side', 'outside-top');
		await page.viewport(1000, 720);
		await settled();
		expect(beside().below).toBe(4);
	});

	it('follows a setting that changes while it is open', async () => {
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 300)
		});
		const as = async (given: Record<string, unknown>) => {
			await rerender({ given });
			await settled();
			return beside();
		};
		expect(await as({ align: 'end' })).toMatchObject({ right: 0, below: 4 });
		expect(await as({ side: 'outside-top' })).toMatchObject({ left: 0, above: 4 });
		expect(await as({ overlayProps: { anchorSide: 'outside-top' } })).toMatchObject({ above: 4 });
		expect(
			await as({ side: 'outside-bottom', overlayProps: { anchorSide: 'outside-top' } })
		).toMatchObject({ below: 4 });
		expect(await as({ anchorOffset: 20 })).toMatchObject({ left: 0, below: 20 });
		expect(await as({ alignmentOffset: 30 })).toMatchObject({ left: 30, below: 4 });
	});

	it('goes on to where the page scrolls to, unless displayInViewport keeps it seen', async () => {
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			above: 480,
			place: 'height: 1500px',
			size: [200, 550]
		});
		await settled();
		expect(box(overlay()).bottom).toBeGreaterThan(720);
		await rerender({ given: { displayInViewport: true } });
		await settled();
		expect(box(overlay()).bottom).toBeLessThanOrEqual(720);
	});

	it('is at the start of the text of its anchor, in right-to-left text on the right', async () => {
		document.documentElement.dir = 'rtl';
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			place: 'position: absolute; left: 400px; top: 300px'
		});
		const as = async (given: Record<string, unknown>) => {
			await rerender({ given });
			await settled();
			return beside();
		};
		for (const side of ['outside-bottom', 'outside-top', 'inside-top', 'inside-bottom']) {
			const inside = side.startsWith('inside') ? 4 : 0;
			expect((await as({ side })).right, side).toBe(0 - inside);
			expect((await as({ side, align: 'end' })).left, side).toBe(inside);
			const { left, right } = await as({ side, align: 'center' });
			expect(Math.abs(left + right), side).toBeLessThanOrEqual(1);
		}
		expect((await as({ alignmentOffset: 10 })).right).toBe(-10);

		// Beside it, these are from top to bottom, and the sides are the ones they name.
		await as({ side: 'outside-right' });
		expect(box(overlay()).top).toBe(box(anchor()).top);
		expect(box(overlay()).left).toBe(box(anchor()).right + 4);
		await as({ side: 'outside-right', align: 'end' });
		expect(box(overlay()).bottom).toBe(box(anchor()).bottom);
	});

	it('goes by the text of its anchor, and not of the page', async () => {
		await render(AnchoredOverlayPage, {
			open: true,
			place: 'direction: rtl; position: absolute; left: 400px; top: 300px'
		});
		await settled();
		expect(beside()).toMatchObject({ right: 0, below: 4 });
	});

	it('is beside its anchor in right-to-left text too where there is room only there', async () => {
		document.documentElement.dir = 'rtl';
		await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 250),
			size: [200, 290],
			given: { side: 'outside-top' }
		});
		await page.viewport(1000, 560);
		await settled();
		expect(overlay()!.dataset.side).toMatch(/^outside-(left|right)$/);
		expect(box(overlay()).top).toBe(box(anchor()).top);
	});

	it('is at the start of the text too where there is no room beside its anchor', async () => {
		document.documentElement.dir = 'rtl';
		await page.viewport(420, 720);
		await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(180, 300),
			given: { side: 'outside-right' }
		});
		await settled();
		expect(overlay()).toHaveAttribute('data-side', 'outside-bottom');
		expect(beside()).toMatchObject({ right: 0, below: 4 });
	});

	it('is told to the app as it opens, and each time it changes', async () => {
		const onPositionChange = vi.fn();
		const { rerender } = await render(AnchoredOverlayPage, {
			place: absolute(400, 300),
			given: { onPositionChange }
		});
		await settled();
		expect(onPositionChange).not.toHaveBeenCalled();

		await button('Open').click();
		await settled();
		const { left, top } = box(overlay());
		const position = { left, top, anchorSide: 'outside-bottom', anchorAlign: 'start' };
		expect(onPositionChange.mock.calls).toEqual([[{ position }]]);

		// Where nothing moves, nothing is told.
		window.dispatchEvent(new Event('resize'));
		await rerender({ given: { onPositionChange, width: 'small' } });
		await settled();
		expect(onPositionChange).toHaveBeenCalledOnce();

		await page.viewport(1000, 380);
		await settled();
		expect(onPositionChange).toHaveBeenCalledTimes(2);
		expect(onPositionChange).toHaveBeenLastCalledWith({
			position: { ...position, top: box(overlay()).top, anchorSide: 'outside-top' }
		});

		await userEvent.keyboard('{Escape}');
		await settled();
		expect(onPositionChange).toHaveBeenCalledTimes(2);
		await button('Open').click();
		await settled();
		expect(onPositionChange).toHaveBeenCalledTimes(3);
		expect(onPositionChange).toHaveBeenLastCalledWith({
			position: { ...position, top: box(overlay()).top, anchorSide: 'outside-top' }
		});
	});

	it('is told of another side and alignment, where it stays for both', async () => {
		const onPositionChange = vi.fn();
		const offsets = { anchorOffset: 0, alignmentOffset: 0, onPositionChange };
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 300),
			given: { side: 'inside-top', align: 'start', ...offsets }
		});
		await settled();
		// The anchor is as large as what is on it, so that each side of it is the same place.
		const { width, height } = overlay()!.getBoundingClientRect();
		await rerender({ button: { style: `width: ${width}px; height: ${height}px` } });
		await settled();
		const placed = box(overlay());
		onPositionChange.mockClear();

		await rerender({ given: { side: 'inside-bottom', align: 'start', ...offsets } });
		await settled();
		await rerender({ given: { side: 'inside-bottom', align: 'end', ...offsets } });
		await settled();
		const { left, top } = placed;
		expect(onPositionChange.mock.calls).toEqual([
			[{ position: { left, top, anchorSide: 'inside-bottom', anchorAlign: 'start' } }],
			[{ position: { left, top, anchorSide: 'inside-bottom', anchorAlign: 'end' } }]
		]);
		expect(box(overlay())).toEqual(placed);
		expect(overlay()).toHaveAttribute('data-side', 'inside-bottom');
	});

	it('stays, and is not told, where only a rounding error moves it', async () => {
		const onPositionChange = vi.fn();
		await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 400),
			given: { side: 'outside-top', align: 'end', onPositionChange }
		});
		await settled();
		expect(onPositionChange).toHaveBeenCalledOnce();

		const drawn = overlay()!;
		const placed = drawn.style.cssText;
		const { x, y, width, height } = drawn.getBoundingClientRect();
		const measure = vi.spyOn(drawn, 'getBoundingClientRect');
		const resizeBy = async (across: number, down: number) => {
			measure.mockReturnValue(new DOMRect(x, y, width + across, height + down));
			window.dispatchEvent(new Event('resize'));
			await frames(1);
		};

		// One step of the 32-bit numbers that Safari measures with, which it is off by as it slides in.
		for (const step of [2 ** -16, -(2 ** -16)]) {
			await resizeBy(step, 0);
			await resizeBy(0, step);
		}
		expect(measure).toHaveBeenCalled();
		expect(onPositionChange).toHaveBeenCalledOnce();
		expect(drawn.style.cssText).toBe(placed);

		// The least that a browser lays out by.
		await resizeBy(0, 1 / 64);
		expect(onPositionChange).toHaveBeenCalledTimes(2);
		await resizeBy(1 / 64, 1 / 64);
		expect(onPositionChange).toHaveBeenCalledTimes(3);
		expect(drawn.style.cssText).not.toBe(placed);
	});

	it('is told by its own names in right-to-left text', async () => {
		document.documentElement.dir = 'rtl';
		const onPositionChange = vi.fn();
		await render(AnchoredOverlayPage, {
			open: true,
			place: absolute(400, 300),
			given: { onPositionChange, align: 'end' }
		});
		await settled();
		expect(onPositionChange.mock.calls).toEqual([
			[{ position: expect.objectContaining({ anchorAlign: 'end' }) as unknown }]
		]);
	});

	describe('with pinPosition', () => {
		const height = () => Math.round(overlay()!.getBoundingClientRect().height);

		it('stays where it is above its anchor as its content shrinks', async () => {
			const { rerender } = await render(AnchoredOverlayPage, {
				open: true,
				place: absolute(400, 600),
				size: [200, 200],
				given: { pinPosition: true }
			});
			await settled();
			const { top } = box(overlay());
			expect(beside().above).toBe(4);
			await rerender({ size: [200, 60] });
			await settled();
			expect(box(overlay()).top).toBe(top);
			expect(height()).toBe(200);

			// It has room for content that is higher again.
			await rerender({ size: [200, 260] });
			await settled();
			expect(height()).toBe(260);
			expect(beside().above).toBe(4);
			expect(overlay()!.scrollHeight).toBe(overlay()!.clientHeight);

			// It is as high as its content where it is no longer pinned.
			await rerender({ size: [200, 60], place: absolute(400, 100) });
			window.dispatchEvent(new Event('resize'));
			await settled();
			expect(beside().below).toBe(4);
			expect(height()).toBe(60);
		});

		it('keeps its height whatever its box is', async () => {
			document.getElementById('page-style')!.textContent = 'body { margin: 0; }';
			const { rerender } = await render(AnchoredOverlayPage, {
				open: true,
				place: absolute(400, 600),
				size: [200, 200],
				given: {
					pinPosition: true,
					overlayProps: { style: 'padding: 10px; border: 1px solid' }
				}
			});
			await settled();
			expect(height()).toBe(222);
			await rerender({ size: [200, 60] });
			await settled();
			window.dispatchEvent(new Event('resize'));
			await settled();
			expect(height()).toBe(222);
			expect(overlay()!.style.borderWidth).toBe('1px');
		});

		it('is as high as its content below its anchor, or once it opens again', async () => {
			const { rerender } = await render(AnchoredOverlayPage, {
				open: true,
				place: absolute(400, 100),
				size: [200, 200],
				given: { pinPosition: true }
			});
			await settled();
			await rerender({ size: [200, 60] });
			await settled();
			expect(beside().below).toBe(4);
			expect(height()).toBe(60);

			await rerender({ place: absolute(400, 600), size: [200, 200], open: false });
			await rerender({ open: true });
			await settled();
			expect(height()).toBe(200);
			await rerender({ open: false, size: [200, 60] });
			await rerender({ open: true });
			await settled();
			expect(height()).toBe(60);
		});

		it('can shrink without it', async () => {
			const { rerender } = await render(AnchoredOverlayPage, {
				open: true,
				place: absolute(400, 650),
				size: [200, 200]
			});
			await settled();
			await rerender({ size: [200, 60] });
			await settled();
			expect(height()).toBe(60);
			expect(beside().above).toBe(4);
		});
	});
});

describe("AnchoredOverlay's focus", () => {
	const focused = () => document.activeElement?.textContent;

	it.each(['click', 'key', 'app'])(
		'goes to the first element inside, and back to the anchor, opened by a %s',
		async (how) => {
			const { rerender } = await render(AnchoredOverlayPage);
			// Each time.
			for (let time = 0; time < 3; time++) {
				if (how === 'click') press(anchor());
				if (how === 'key') {
					anchor().focus();
					await userEvent.keyboard('{Enter}');
				}
				if (how === 'app') await rerender({ open: true });
				await settled();
				expect(focused()).toBe('One');
				await userEvent.keyboard('{Escape}');
				expect(focused()).toBe('Open');
				if (how === 'app') await rerender({ open: false });
			}
		}
	);

	it.each(['overlayProps', 'focusTrapSettings'] as const)(
		'goes to the initialFocusRef of %s',
		async (focusSecond) => {
			await render(AnchoredOverlayPage, { focusSecond });
			await button('Open').click();
			await settled();
			expect(focused()).toBe('Two');
		}
	);

	it.each(['overlayProps', 'focusTrapSettings'] as const)(
		'goes back to the returnFocusRef of %s',
		async (returnOutside) => {
			await render(AnchoredOverlayPage, { returnOutside });
			await button('Open').click();
			await settled();
			await userEvent.keyboard('{Escape}');
			expect(focused()).toBe('outside');
		}
	);

	it('goes back to what had it before with restoreFocusOnCleanUp', async () => {
		await render(AnchoredOverlayPage, {
			given: { focusTrapSettings: { restoreFocusOnCleanUp: true } }
		});
		await button('elsewhere').click();
		await settled();
		expect(focused()).toBe('One');
		await userEvent.keyboard('{Escape}');
		expect(focused()).toBe('elsewhere');
	});

	it("doesn't go back with preventFocusOnClose, but to the trap's returnFocusRef", async () => {
		const given = { overlayProps: { preventFocusOnClose: true } };
		const { rerender } = await render(AnchoredOverlayPage, { given });
		await button('Open').click();
		await settled();
		await userEvent.keyboard('{Escape}');
		expect(document.activeElement).toBe(document.body);

		await rerender({ returnOutside: 'focusTrapSettings' });
		await button('Open').click();
		await settled();
		await userEvent.keyboard('{Escape}');
		expect(focused()).toBe('outside');
	});

	it('stays inside, where it moves with the up and down arrows, Home and End', async () => {
		await render(AnchoredOverlayPage, { open: true });
		await settled();
		const keys: [string, string][] = [
			['{ArrowUp}', 'One'],
			['{ArrowDown}', 'Two'],
			['{ArrowRight}', 'Two'],
			['{ArrowDown}', 'Three'],
			['{ArrowDown}', 'Three'],
			['{Home}', 'One'],
			['{End}', 'Three'],
			['{ArrowUp}', 'Two'],
			// One tab stop, as nothing else can take the focus.
			['{Tab}', 'Two'],
			['{Shift>}{Tab}{/Shift}', 'Two']
		];
		for (const [key, name] of keys) {
			await userEvent.keyboard(key);
			expect(focused(), key).toBe(name);
		}
		(button('outside').element() as HTMLElement).focus();
		expect(focused()).toBe('Two');
	});

	it('goes round and through with settings of the zone', async () => {
		await render(AnchoredOverlayPage, {
			open: true,
			given: {
				focusZoneSettings: { bindKeys: FocusKeys.ArrowHorizontal, focusOutBehavior: 'wrap' }
			}
		});
		await settled();
		for (const [key, name] of [
			['{ArrowDown}', 'One'],
			['{ArrowRight}', 'Two'],
			['{ArrowLeft}', 'One'],
			['{ArrowLeft}', 'Three'],
			['{ArrowRight}', 'One']
		]) {
			await userEvent.keyboard(key);
			expect(focused(), key).toBe(name);
		}
	});

	it.each(['stop', 'wrap'] as const)(
		'goes to the left with the left arrow in right-to-left text, with a focusOutBehavior of %s',
		async (focusOutBehavior) => {
			document.documentElement.dir = 'rtl';
			await render(AnchoredOverlayPage, {
				open: true,
				given: { focusZoneSettings: { bindKeys: FocusKeys.ArrowHorizontal, focusOutBehavior } }
			});
			await settled();
			const wraps = focusOutBehavior === 'wrap';
			for (const [key, name] of [
				['{ArrowLeft}', 'Two'],
				['{ArrowRight}', 'One'],
				['{ArrowRight}', wraps ? 'Three' : 'One'],
				['{ArrowLeft}', wraps ? 'One' : 'Two'],
				['{ArrowLeft}', wraps ? 'Two' : 'Three'],
				['{ArrowLeft}', 'Three']
			]) {
				await userEvent.keyboard(key);
				expect(focused(), key).toBe(name);
			}
		}
	);

	it("leaves out what the zone's filter does, and asks its getNextFocusable first", async () => {
		document.documentElement.dir = 'rtl';
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			given: {
				focusZoneSettings: {
					bindKeys: FocusKeys.ArrowHorizontal,
					focusableElementFilter: (element: HTMLElement) => element.textContent !== 'Two'
				}
			}
		});
		await settled();
		await userEvent.keyboard('{ArrowLeft}');
		expect(focused()).toBe('Three');

		await rerender({ open: false });
		await rerender({
			open: true,
			given: {
				focusZoneSettings: {
					getNextFocusable: (direction) =>
						direction === 'next' ? (button('Three').element() as HTMLElement) : undefined
				}
			}
		});
		await settled();
		await userEvent.keyboard('{ArrowDown}');
		expect(focused()).toBe('Three');
		// It takes the sideways arrows too, as focusZone does with a getNextFocusable.
		await userEvent.keyboard('{ArrowRight}');
		expect(focused()).toBe('Two');
		await userEvent.keyboard('{ArrowRight}');
		expect(focused()).toBe('One');
		await userEvent.keyboard('{ArrowLeft}');
		expect(focused()).toBe('Three');
	});

	it.each(['ltr', 'rtl'])(
		'can stay in a field, which names the element that the arrows are at, in %s text',
		async (dir) => {
			document.documentElement.dir = dir;
			await render(AnchoredOverlayPage, {
				open: true,
				field: true,
				given: {
					focusTrapSettings: { disabled: true },
					focusZoneSettings: { bindKeys: FocusKeys.ArrowAll }
				}
			});
			const input = page.getByLabelText('Field').element() as HTMLElement;
			input.focus();
			await settled();
			const at = (): string | null | undefined =>
				document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;
			const forward = dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}';
			const back = dir === 'rtl' ? '{ArrowRight}' : '{ArrowLeft}';
			for (const [key, name] of [
				['{ArrowDown}', 'Two'],
				[forward, 'Three'],
				[back, 'Two'],
				['{ArrowUp}', 'One']
			]) {
				await userEvent.keyboard(key);
				expect(at(), key).toBe(name);
				expect(document.activeElement, key).toBe(input);
			}
		}
	);

	it('goes from one element to the next with Tab, with the zone disabled', async () => {
		await render(AnchoredOverlayPage, {
			open: true,
			given: { focusZoneSettings: { disabled: true } }
		});
		await settled();
		await userEvent.keyboard('{ArrowDown}');
		expect(focused()).toBe('One');
		for (const name of ['Two', 'Three', 'One']) {
			await userEvent.keyboard('{Tab}');
			expect(focused()).toBe(name);
		}
	});

	it('is free to go with the trap disabled, and starts at the anchor', async () => {
		await render(AnchoredOverlayPage, { given: { focusTrapSettings: { disabled: true } } });
		await button('Open').click();
		await settled();
		expect(focused()).toBe('Open');
		(button('outside').element() as HTMLElement).focus();
		expect(focused()).toBe('outside');
	});

	it("goes back to the anchor with the trap disabled, whatever the trap's returnFocusRef", async () => {
		await render(AnchoredOverlayPage, {
			returnOutside: 'focusTrapSettings',
			given: { focusTrapSettings: { disabled: true } }
		});
		await button('Open').click();
		await settled();
		(button('One').element() as HTMLElement).focus();
		await userEvent.keyboard('{Escape}');
		expect(focused()).toBe('Open');
	});

	it('is free as the trap is disabled while it is open, and stays inside again after', async () => {
		const trap = (more: object) => ({
			given: {
				focusTrapSettings: { allowOutsideClick: true, restoreFocusOnCleanUp: true, ...more },
				overlayProps: { onClickOutside: () => {} }
			}
		});
		const { rerender } = await render(AnchoredOverlayPage, trap({}));
		await button('elsewhere').click();
		await settled();
		const outside = button('outside').element() as HTMLElement;
		outside.focus();
		expect(focused()).toBe('One');
		await rerender(trap({ disabled: true }));
		outside.focus();
		expect(focused()).toBe('outside');

		await rerender(trap({}));
		expect(focused()).toBe('One');
		await button('outside').click();
		await rerender(trap({ disabled: true }));
		await rerender(trap({}));
		outside.focus();
		expect(focused()).toBe('One');
		// To what had it before this trap.
		await userEvent.keyboard('{Escape}');
		expect(focused()).toBe('outside');
	});

	it('stays outside after a click there has ended the trap, with preventFocusOnClose', async () => {
		await render(AnchoredOverlayPage, {
			given: {
				focusTrapSettings: { allowOutsideClick: true, restoreFocusOnCleanUp: true },
				overlayProps: { onClickOutside: () => {}, preventFocusOnClose: true }
			}
		});
		await button('elsewhere').click();
		await settled();
		await button('outside').click();
		await userEvent.keyboard('{Escape}');
		expect(overlay()).toBeNull();
		expect(focused()).toBe('outside');
	});

	it.each([false, true])(
		'follows a click outside that leaves it open with an allowOutsideClick of %s',
		async (allowOutsideClick) => {
			await render(AnchoredOverlayPage, {
				ignoresOutside: false,
				given: {
					focusTrapSettings: { allowOutsideClick, restoreFocusOnCleanUp: true },
					overlayProps: { onClickOutside: () => {} }
				}
			});
			await button('elsewhere').click();
			await settled();
			await button('outside').click();
			expect(overlay()).not.toBeNull();
			expect(focused()).toBe(allowOutsideClick ? 'outside' : 'One');

			// Once the trap has ended, it hands nothing back, and the overlay does.
			await userEvent.keyboard('{Escape}');
			expect(focused()).toBe(allowOutsideClick ? 'Open' : 'elsewhere');

			// And there is a trap again as it opens.
			await button('elsewhere').click();
			await settled();
			expect(focused()).toBe('One');
			await userEvent.keyboard('{Escape}');
			expect(focused()).toBe('elsewhere');
		}
	);

	it('stays where it is as another prop changes, with the zone disabled too', async () => {
		const settings = () => ({
			focusTrapSettings: { restoreFocusOnCleanUp: true },
			focusZoneSettings: { disabled: true }
		});
		const { rerender } = await render(AnchoredOverlayPage, { given: settings() });
		await button('elsewhere').click();
		await settled();
		await userEvent.keyboard('{Tab}');
		await rerender({ given: { ...settings(), width: 'medium' } });
		await settled();
		expect(focused()).toBe('Two');
	});

	it('stays where it is as another prop changes', async () => {
		const focusTrapSettings = { restoreFocusOnCleanUp: true };
		const { rerender } = await render(AnchoredOverlayPage, { given: { focusTrapSettings } });
		await button('elsewhere').click();
		await settled();
		await userEvent.keyboard('{ArrowDown}');
		await rerender({
			given: {
				width: 'medium',
				focusTrapSettings: { ...focusTrapSettings },
				focusZoneSettings: {}
			}
		});
		await rerender({ label: 'Opened' });
		await settled();
		expect(focused()).toBe('Two');
		await userEvent.keyboard('{ArrowDown}');
		expect(focused()).toBe('Three');
		await userEvent.keyboard('{Escape}');
		expect(focused()).toBe('elsewhere');
	});
});

describe('AnchoredOverlay with an anchor of the app', () => {
	it('is beside it, and leaves opening to the app', async () => {
		const told = vi.fn();
		await render(AnchoredOverlayPage, { detached: true, told, place: absolute(400, 300) });
		const own = button('own').element() as HTMLElement;
		expect(own).not.toHaveAttribute('aria-haspopup');
		await button('own').click();
		await settled();
		expect(box(overlay()).left).toBe(box(own).left);
		expect(box(overlay()).top).toBe(box(own).bottom + 4);

		// A click on it isn't one outside, which would have the app open it again.
		await button('own').click();
		await settled();
		expect(overlay()).toBeNull();
		expect(told).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(own);

		await button('own').click();
		await settled();
		await userEvent.keyboard('{Escape}');
		expect(gestures(told)).toEqual(['close escape']);
		expect(document.activeElement).toBe(own);
	});
});

describe('AnchoredOverlay on a narrow screen', () => {
	const fullscreen = { narrow: 'fullscreen', regular: 'anchored' } as const;
	const close = () => page.getByRole('button', { name: 'Close' });

	it('covers it with a variant of fullscreen, with a close button', async () => {
		await page.viewport(375, 720);
		const told = vi.fn();
		await render(AnchoredOverlayPage, { open: true, told, given: { variant: fullscreen } });
		await settled();
		expect(box(overlay())).toEqual({ left: 0, top: 0, right: 375, bottom: 720 });
		await expect.element(close()).toBeVisible();
		expect(box(close().element())).toMatchObject({ top: 8, right: 367 });
		expect(document.activeElement).toBe(close().element());

		await close().click();
		expect(overlay()).toBeNull();
		expect(gestures(told)).toEqual(['close close']);
		expect(document.activeElement).toBe(anchor());
	});

	it('has the close button inside of its padding', async () => {
		await page.viewport(375, 720);
		await render(AnchoredOverlayPage, {
			open: true,
			given: { variant: fullscreen, overlayProps: { style: 'padding: 20px' } }
		});
		await settled();
		expect(box(close().element())).toMatchObject({ top: 28, right: 347 });
	});

	it('has the close button at the end of the text in right-to-left text', async () => {
		document.documentElement.dir = 'rtl';
		await page.viewport(375, 720);
		await render(AnchoredOverlayPage, { open: true, given: { variant: fullscreen } });
		await settled();
		expect(box(overlay())).toEqual({ left: 0, top: 0, right: 375, bottom: 720 });
		expect(box(close().element())).toMatchObject({ top: 8, left: 8 });
	});

	it('is beside its anchor on a wider one, without the button', async () => {
		await page.viewport(768, 720);
		await render(AnchoredOverlayPage, { open: true, given: { variant: fullscreen } });
		await settled();
		expect(beside()).toMatchObject({ left: 0, below: 4 });
		expect(document.querySelector('.ResponsiveCloseButton')).toBeNull();
		expect(document.activeElement?.textContent).toBe('One');
		await userEvent.keyboard('{ArrowDown}');
		expect(document.activeElement?.textContent).toBe('Two');

		// It is there once the screen is narrow, for the arrows too.
		await page.viewport(767, 720);
		await settled();
		await expect.element(close()).toBeVisible();
		expect(box(overlay())).toEqual({ left: 0, top: 0, right: 767, bottom: 720 });
		await userEvent.keyboard('{Home}');
		expect(document.activeElement).toBe(close().element());
		await userEvent.keyboard('{ArrowDown}');
		expect(document.activeElement?.textContent).toBe('One');
	});

	it.each([
		{ variant: fullscreen, displayCloseButton: false },
		{ variant: { narrow: 'anchored', regular: 'anchored' } as const },
		{}
	])('has no close button with %o', async (given) => {
		await page.viewport(375, 720);
		await render(AnchoredOverlayPage, { open: true, given });
		await settled();
		expect(document.querySelector('.ResponsiveCloseButton')).toBeNull();
	});

	it('gives closeButtonProps to the close button', async () => {
		await page.viewport(375, 720);
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			given: {
				variant: fullscreen,
				closeButtonProps: { 'aria-label': 'Done', class: 'mine', size: 'small', id: 'done' }
			}
		});
		await settled();
		const done = page.getByRole('button', { name: 'Done' });
		await expect.element(done).toBeVisible();
		await expect.element(done).toHaveClass('mine', 'ResponsiveCloseButton');
		await expect.element(done).toHaveAttribute('data-size', 'small');
		await expect.element(done).toHaveAttribute('id', 'done');
		await expect.element(done).toHaveAttribute('data-variant', 'invisible');

		await rerender({
			given: { variant: fullscreen, closeButtonProps: { 'aria-labelledby': 'outside-name' } }
		});
		await frames();
		const named = document.querySelector('.ResponsiveCloseButton')!;
		expect(named).toHaveAttribute('aria-labelledby', 'outside-name');
		expect(named).not.toHaveAttribute('aria-label');
	});
});

describe("AnchoredOverlay's elements", () => {
	it('has a data-component for each of its parts, in a Portal', async () => {
		await page.viewport(375, 720);
		const { container } = await render(AnchoredOverlayPage, {
			open: true,
			given: { variant: { regular: 'anchored', narrow: 'fullscreen' } }
		});
		await settled();
		expect(overlay()).toHaveAttribute('data-component', 'AnchoredOverlay');
		expect(overlay()!.querySelector('button')).toHaveAttribute(
			'data-component',
			'AnchoredOverlay.CloseButton'
		);
		expect(container.contains(overlay())).toBe(false);
		expect(overlay()!.closest('[data-component="Portal"]')).not.toBeNull();
	});

	it('gives the app its anchor, and its overlay while it is open', async () => {
		const refs = vi.fn();
		const { rerender } = await render(AnchoredOverlayPage, { refs });
		expect(refs.mock.lastCall![0]).toBe(anchor());
		expect(refs.mock.lastCall![1]).toBeFalsy();
		for (let time = 0; time < 2; time++) {
			await rerender({ open: true });
			await settled();
			expect(refs.mock.lastCall).toEqual([anchor(), overlay()]);
			expect(overlay()).not.toBeNull();
			await rerender({ open: false, given: { width: 'small' } });
			await frames();
			expect(refs.mock.lastCall).toEqual([anchor(), null]);
		}
	});

	it("calls a function binding with its overlay, and doesn't need it back", async () => {
		const set = vi.fn();
		const { rerender } = await render(RefOf, {
			component,
			given: { open: true, anchorRef: document.body },
			set
		});
		await settled();
		const first = overlay();
		expect(first).toBeInstanceOf(HTMLDivElement);
		expect(set.mock.calls).toEqual([[first]]);
		await rerender({ given: { open: false, anchorRef: document.body } });
		await frames();
		expect(set.mock.lastCall).toEqual([null]);
		await rerender({ given: { open: true, anchorRef: document.body } });
		await settled();
		expect(overlay()).not.toBe(first);
		expect(set.mock.lastCall).toEqual([overlay()]);
	});

	it('is beside another anchor once the app draws one', async () => {
		const first = document.body.appendChild(document.createElement('button'));
		const second = document.body.appendChild(document.createElement('button'));
		first.style.cssText = absolute(100, 100);
		second.style.cssText = absolute(500, 300);
		const { rerender } = await render(RefOf, {
			component,
			given: { open: true, anchorRef: first },
			set: vi.fn()
		});
		await settled();
		expect(box(overlay()).left).toBe(100);
		await rerender({ given: { open: true, anchorRef: second } });
		await settled();
		expect(box(overlay()).left).toBe(500);
		first.remove();
		second.remove();
	});

	it('is drawn, with the focus in it, once a page the server drew is hydrated', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		const id = anchor().id;
		const app = hydrate(AnchoredOverlayPage as Component<object>, {
			target,
			props: { open: true }
		});
		await tick();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		expect(anchor().id).toBe(id);
		await settled();
		await expect.element(page.getByRole('dialog')).toBeVisible();
		await expect.element(button('One')).toHaveFocus();
		await unmountApp(app);
		expect(overlay()).toBeNull();
		target.remove();
	});

	it('stops following its anchor once it is closed', async () => {
		const place = vi.spyOn(Element.prototype, 'getBoundingClientRect');
		const { rerender } = await render(AnchoredOverlayPage, { open: true, above: 1000 });
		await settled();
		await rerender({ open: false });
		await settled();
		place.mockClear();
		window.dispatchEvent(new Event('resize'));
		window.scrollTo(0, 100);
		await rerender({ above: 1100 });
		await frames(4);
		expect(place).not.toHaveBeenCalled();
	});
});

describe("AnchoredOverlay's opening slide", () => {
	const starts = (animate: { mock: { results: { value?: unknown }[] } }) =>
		animate.mock.results.map(
			({ value }) =>
				((value as Animation).effect as KeyframeEffect).getKeyframes()[0].transform as string
		);

	it.each([
		{ side: 'outside-bottom', start: 'translate(0px, -8px)' },
		{ side: 'outside-right', start: 'translate(-8px, 0px)' }
	] as const)(
		'is from the $side of its anchor, once each time it opens',
		async ({ side, start }) => {
			const animate = vi.spyOn(Element.prototype, 'animate');
			const { rerender } = await render(AnchoredOverlayPage, {
				open: true,
				place: absolute(400, 300),
				given: { side }
			});
			await settled();
			expect(starts(animate)).toEqual([start]);
			await rerender({ given: { side, width: 'medium' } });
			await settled();
			expect(animate).toHaveBeenCalledOnce();
			await rerender({ open: false });
			await rerender({ open: true });
			await settled();
			expect(starts(animate)).toEqual([start, start]);
		}
	);

	it('is stopped as it closes', async () => {
		const animate = vi.spyOn(Element.prototype, 'animate');
		const { rerender } = await render(AnchoredOverlayPage, { open: true });
		await frames();
		const animation = animate.mock.results[0].value as Animation;
		const cancel = vi.spyOn(animation, 'cancel');
		await rerender({ open: false });
		expect(cancel).toHaveBeenCalled();
	});

	it("isn't there while it is hidden", async () => {
		const animate = vi.spyOn(Element.prototype, 'animate');
		const { rerender } = await render(AnchoredOverlayPage, {
			open: true,
			given: { overlayProps: { visibility: 'hidden' } }
		});
		await settled();
		expect(animate).not.toHaveBeenCalled();
		await rerender({ given: {} });
		await settled();
		expect(animate).toHaveBeenCalledOnce();
	});

	describe.runIf(server.browser === 'chromium')('with reduced motion', () => {
		const emulate = (value: string) =>
			(cdp() as unknown as { send(name: string, params: object): Promise<void> }).send(
				'Emulation.setEmulatedMedia',
				{ features: [{ name: 'prefers-reduced-motion', value }] }
			);
		afterEach(() => emulate(''));

		it("isn't there", async () => {
			await emulate('reduce');
			const animate = vi.spyOn(Element.prototype, 'animate');
			await render(AnchoredOverlayPage, { open: true });
			await settled();
			expect(overlay()).toBeVisible();
			expect(animate).not.toHaveBeenCalled();
		});
	});
});
