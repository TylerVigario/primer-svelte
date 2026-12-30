// @primer/react 38.50.0's own tests (packages/react/src/Overlay/Overlay.test.tsx), case by case, but
// those of the look of its stories, and tests of the markup, of the stylesheet, and of where the port
// departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, tick, unmount as unmountApp, type Component } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	overlays,
	primerMarkup,
	type OverlayCase
} from '../../testing/OverlayMarkup.js';
import serverMarkup from '../../testing/Overlay.server.txt?raw';
import primerStyles from '../../testing/OverlayPrimer.css?raw';
import OverlayCases from './OverlayCases.test.svelte';
import OverlayInside from './OverlayInside.test.svelte';
import OverlayPage from './OverlayPage.test.svelte';

const drawnOverlay = () => document.querySelector<HTMLElement>('.Overlay')!;
const dialog = (name = 'Outer') => page.getByRole('dialog', { name, exact: true });
const button = (name: string) => page.getByRole('button', { name, exact: true });
const box = (element: Element = drawnOverlay()) => {
	const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
	return { left, top, right, bottom, width, height };
};
const names = (told: ReturnType<typeof vi.fn>) =>
	told.mock.calls.map(([what]: unknown[]) => what as string);

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As Primer's BaseStyles sizes everything.
	document.head.append(
		Object.assign(document.createElement('style'), {
			id: 'page-style',
			textContent: '* { box-sizing: border-box; } body { margin: 0; }'
		})
	);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.restoreAllMocks();
	for (const name of ['data-color-mode', 'data-light-theme', 'dir'])
		document.documentElement.removeAttribute(name);
	for (const id of ['page-style', 'primer-style']) document.getElementById(id)?.remove();
	document.body.removeAttribute('style');
});

const maxWidths = new Set(['max-width', 'max-inline-size']);

describe('Overlay', () => {
	it('renders with the custom className', async () => {
		await render(OverlayCases, { overlay: { class: 'test-class' } });
		expect(drawnOverlay()).toHaveClass('Overlay', 'test-class');
	});

	it('should focus initialFocusRef element passed into function on open', async () => {
		await render(OverlayPage, { focusConfirm: true });
		await button('open overlay').click();
		await expect.element(button('Confirm')).toHaveFocus();
	});

	it('should focus first element on open when no initialFocusRef is passed', async () => {
		await render(OverlayPage);
		await button('open overlay').click();
		await expect.element(button('Cancel')).toHaveFocus();
	});

	it('should not focus any element within the overlay on open when preventFocusOnOpen prop is true', async () => {
		await render(OverlayPage, { focusConfirm: true, overlay: { preventFocusOnOpen: true } });
		await button('open overlay').click();
		await expect.element(dialog()).toBeVisible();
		expect(dialog().element().contains(document.activeElement)).toBe(false);
	});

	it.each([undefined, true])(
		'should focus returnFocusRef element on close, with preventFocusOnOpen %s',
		async (preventFocusOnOpen) => {
			await render(OverlayPage, { overlay: { preventFocusOnOpen } });
			await button('open overlay').click();
			await button('Cancel').click();
			await expect.element(dialog()).not.toBeInTheDocument();
			await expect.element(button('open overlay')).toHaveFocus();
		}
	);

	it.each([undefined, false, true])(
		'controls focus restoration with preventFocusOnClose set to %s',
		async (preventFocusOnClose) => {
			await render(OverlayPage, { overlay: { preventFocusOnClose } });
			const trigger = button('open overlay');
			await trigger.click();
			await expect.element(button('Cancel')).toHaveFocus();
			expect(dialog().element().getAttributeNames().join()).not.toMatch(/prevent/i);

			await button('Cancel').click();
			await expect.element(dialog()).not.toBeInTheDocument();
			expect(trigger.element().matches(':focus')).toBe(!preventFocusOnClose);
		}
	);

	it('preserves consumer-managed focus when automatic restoration is prevented', async () => {
		const outside = button('outside');
		await render(OverlayPage, {
			overlay: { preventFocusOnClose: true },
			onclose: () => (outside.element() as HTMLElement).focus()
		});
		await button('open overlay').click();
		await button('Cancel').click();
		await expect.element(dialog()).not.toBeInTheDocument();
		await expect.element(outside).toHaveFocus();
	});

	it('should call function when user clicks outside container', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		await button('outside').click();
		expect(told).toHaveBeenCalledExactlyOnceWith('outer click', expect.any(MouseEvent));
		await expect.element(dialog()).not.toBeInTheDocument();
	});

	it('should call function when user presses escape', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		await userEvent.keyboard('{Escape}');
		expect(told).toHaveBeenCalledExactlyOnceWith('outer escape', expect.any(KeyboardEvent));
		await expect.element(dialog()).not.toBeInTheDocument();
	});

	it('is left open by an Escape that ends what is being composed', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		// Safari's has only the key code.
		for (const init of [{ isComposing: true }, { keyCode: 229 }])
			document.activeElement!.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, ...init })
			);
		expect(told).not.toHaveBeenCalled();
		await expect.element(dialog()).toBeVisible();
	});

	it('should close the top most overlay on escape', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		await button('More').click();
		await expect.element(button('Inner button')).toHaveFocus();

		await userEvent.keyboard('{Escape}');
		await expect.element(dialog('Inner')).not.toBeInTheDocument();
		await expect.element(dialog()).toBeVisible();
		await expect.element(button('More')).toHaveFocus();

		await userEvent.keyboard('{Escape}');
		await expect.element(dialog()).not.toBeInTheDocument();
		await expect.element(button('open overlay')).toHaveFocus();
		expect(names(told)).toEqual(['inner escape', 'outer escape']);
	});

	it('should not close overlay when input has event.preventDefault', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		await page.getByRole('textbox', { name: 'Name' }).click();
		await userEvent.keyboard('{Escape}');
		expect(told).not.toHaveBeenCalled();
		await expect.element(dialog()).toBeVisible();
	});

	it('should right align when given `right: 0` and `position: fixed`', async () => {
		await render(OverlayCases, { overlay: { right: 0, position: 'fixed', width: 'small' } });
		expect(getComputedStyle(drawnOverlay()).position).toBe('fixed');
		expect(box()).toMatchObject({ left: 744, right: 1000 });
	});

	it('should left align when not given position and left props', async () => {
		await render(OverlayCases, { overlay: { width: 'small' } });
		expect(getComputedStyle(drawnOverlay()).position).toBe('absolute');
		expect(box()).toMatchObject({ left: 0, right: 256 });
	});
});

describe("Overlay, beyond Primer's tests", () => {
	it.each(Object.entries(overlays))("draws Primer's markup: %s", async (shape, overlay) => {
		await render(OverlayCases, { overlay });
		expect(asDrawn(drawnOverlay().outerHTML)).toBe(asPorted(primerMarkup[shape]));
	});

	it.each([1000, 700])("is styled as Primer's, %ipx wide", async (width) => {
		await page.viewport(width, 720);
		const sheet = Object.assign(document.createElement('style'), {
			id: 'primer-style',
			// Not their animation, which each is at its own point of.
			textContent: `${primerStyles} .Overlay, [class*='prc-Overlay'] { animation: none !important; }`
		});
		document.head.append(sheet);
		for (const [shape, overlay] of Object.entries(overlays)) {
			const { unmount } = await render(OverlayCases, { overlay });
			const drawn = drawnOverlay();
			drawn.insertAdjacentHTML('beforebegin', primerMarkup[shape]);
			const expected = getComputedStyle(drawn.previousElementSibling!);
			const ours = getComputedStyle(drawn);
			const read = (style: CSSStyleDeclaration) =>
				Object.fromEntries(
					[...style]
						// Nor how wide it may be where it is given, which has a test of its own.
						.filter((name) => !name.startsWith('--') && !(overlay.maxWidth && maxWidths.has(name)))
						.map((name) => [name, style.getPropertyValue(name)])
				);
			// One of the two at a time, as one that isn't absolute moves the other.
			drawn.style.display = 'none';
			const theirs = read(expected);
			(drawn.previousElementSibling as HTMLElement).remove();
			drawn.style.removeProperty('display');
			expect(read(ours), shape).toEqual(theirs);
			await unmount();
		}
	});

	it('fades in', async () => {
		await render(OverlayCases);
		const { animationName, animationDuration, animationTimingFunction } =
			getComputedStyle(drawnOverlay());
		expect(animationName).toContain('overlay-appear');
		expect(animationDuration).toBe('0.2s');
		expect(animationTimingFunction).toBe('cubic-bezier(0.33, 1, 0.68, 1)');
		const frames = [...document.styleSheets]
			.flatMap((sheet) => [...sheet.cssRules])
			.find((rule) => rule instanceof CSSKeyframesRule && rule.name === animationName);
		expect((frames as CSSKeyframesRule).findRule('0%')!.style.opacity).toBe('0');
	});

	it('slides from the side of the anchor it is on', async () => {
		const animate = vi.spyOn(Element.prototype, 'animate');
		// Those it has, over or not, but for those it has called off.
		const slides = () =>
			animate.mock.results
				.map(({ value }) => value as Animation)
				.filter(({ playState }) => playState !== 'idle')
				.map(({ effect }) => effect as KeyframeEffect);
		const starts = () => slides().map((slide) => slide.getKeyframes()[0].transform);
		const { rerender } = await render(OverlayCases, { overlay: { anchorSide: 'outside-bottom' } });
		expect(starts()).toEqual(['translate(0px, -8px)']);
		const [slide] = slides();
		expect(slide.target).toBe(drawnOverlay());
		expect(slide.getTiming()).toMatchObject({
			duration: 200,
			easing: 'cubic-bezier(0.33, 1, 0.68, 1)'
		});
		expect(slide.getKeyframes()[1].transform).toBe('translate(0px, 0px)');
		for (const [anchorSide, start] of [
			['inside-top', 'translate(0px, 8px)'],
			['outside-right', 'translate(-8px, 0px)'],
			['inside-left', 'translate(8px, 0px)']
		] as const) {
			await rerender({ overlay: { anchorSide } });
			expect(starts(), anchorSide).toEqual([start]);
		}
		for (const overlay of [
			{ anchorSide: 'inside-center' },
			{},
			{ anchorSide: 'outside-bottom', visibility: 'hidden' }
		] satisfies OverlayCase[]) {
			await rerender({ overlay });
			expect(starts(), JSON.stringify(overlay)).toEqual([]);
		}
		await rerender({ overlay: { anchorSide: 'outside-bottom', visibility: 'visible' } });
		expect(starts()).toEqual(['translate(0px, -8px)']);
	});

	describe.runIf(server.browser === 'chromium')('with media it emulates', () => {
		const emulate = (name: string, value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name, value }] });

		afterEach(() => cdp().send('Emulation.setEmulatedMedia', { features: [] }));

		it('comes without moving for someone who asks for less motion', async () => {
			await emulate('prefers-reduced-motion', 'reduce');
			const animate = vi.spyOn(Element.prototype, 'animate');
			await render(OverlayCases, { overlay: { anchorSide: 'outside-bottom' } });
			expect(animate).not.toHaveBeenCalled();
			expect(getComputedStyle(drawnOverlay()).animationName).toBe('none');
		});

		it('has an outline in forced colors, with the focus as without', async () => {
			await emulate('forced-colors', 'active');
			await render(OverlayCases, { overlay: { tabindex: -1 } });
			const style = getComputedStyle(drawnOverlay());
			expect(document.activeElement).toBe(drawnOverlay());
			expect([style.outlineStyle, style.outlineWidth]).toEqual(['solid', '1px']);
			drawnOverlay().blur();
			expect([style.outlineStyle, style.outlineWidth]).toEqual(['solid', '1px']);
		});
	});

	it('has no outline with the focus otherwise', async () => {
		await render(OverlayCases, { overlay: { tabindex: -1 } });
		expect(document.activeElement).toBe(drawnOverlay());
		expect(getComputedStyle(drawnOverlay()).outlineStyle).toBe('none');
	});

	it.each(['small', 'medium', 'large', 'xlarge', 'xxlarge'] as const)(
		'is as wide as a maxWidth of %s lets it, and never wider than the viewport',
		async (maxWidth) => {
			const widest = { small: 256, medium: 320, large: 480, xlarge: 640, xxlarge: 960 }[maxWidth];
			await render(OverlayCases, { overlay: { maxWidth }, size: [2000, 20] });
			expect(box().width).toBe(widest);
			await page.viewport(320, 720);
			await expect.poll(() => box().width).toBe(Math.min(widest, 320 - 32));
			await page.viewport(240, 720);
			await expect.poll(() => box().width).toBe(240 - 32);
		}
	);

	it('is no taller than the viewport', async () => {
		await render(OverlayCases, { overlay: { maxHeight: 'xlarge' }, size: [20, 2000] });
		expect(box().height).toBe(600);
		await page.viewport(1000, 300);
		await expect.poll(() => box().height).toBe(300);
	});

	it('is as tall as its content between two sides with a height of fit-content', async () => {
		const sides: OverlayCase = { position: 'fixed', top: 0, bottom: 0 };
		const { rerender } = await render(OverlayCases, { overlay: sides, size: [300, 77] });
		expect(box().height).toBe(720);
		await rerender({ overlay: { ...sides, height: 'fit-content' } });
		expect(box().height).toBe(77);
	});

	it('is seen where what is around it is hidden, unless it is hidden itself', async () => {
		document.body.style.visibility = 'hidden';
		const { rerender } = await render(OverlayCases);
		expect(getComputedStyle(drawnOverlay()).visibility).toBe('visible');
		document.body.removeAttribute('style');
		await rerender({ overlay: { visibility: 'hidden' } });
		expect(getComputedStyle(drawnOverlay()).visibility).toBe('hidden');
	});

	it('covers a narrow screen as fullscreen, wherever it is given', async () => {
		const overlay: OverlayCase = {
			// Which has a margin.
			as: 'blockquote',
			responsiveVariant: 'fullscreen',
			top: 50,
			right: 60,
			maxWidth: 'small',
			height: 'xsmall'
		};
		for (const dir of ['ltr', 'rtl']) {
			document.documentElement.dir = dir;
			await page.viewport(1000, 720);
			const { unmount } = await render(OverlayCases, { overlay });
			expect(box(), dir).toMatchObject({ top: 66, right: 900, height: 192 });
			await page.viewport(400, 720);
			await expect
				.poll(() => box(), { message: dir })
				.toMatchObject({ left: 0, top: 0, width: 400, height: 720 });
			await unmount();
		}
	});

	it('has its own place inside another one', async () => {
		await render(OverlayInside, {
			outer: { top: 100, left: 300, width: 'medium', height: 'small' },
			inner: { position: 'fixed', right: 0, width: 'small' }
		});
		await expect.poll(() => document.getElementById('inner')).not.toBeNull();
		const inner = document.getElementById('inner')!;
		expect(document.getElementById('outer')!.contains(inner)).toBe(true);
		expect(box(inner)).toMatchObject({ left: 744, right: 1000 });
		expect(getComputedStyle(inner).getPropertyValue('--top')).toBe('auto');
	});

	it('keeps the height its content has as it opens, while its height is initial', async () => {
		const { rerender } = await render(OverlayCases, {
			overlay: { height: 'initial' },
			size: [300, 77]
		});
		expect(box().height).toBe(77);
		await rerender({ size: [300, 200] });
		expect(box().height).toBe(77);
		await rerender({ overlay: { height: 'auto' } });
		expect(box().height).toBe(200);
		await rerender({ overlay: { height: 'initial' } });
		expect(box().height).toBe(200);
		await rerender({ overlay: { height: 'small' } });
		expect(box().height).toBe(256);
	});

	it('hands out the element it draws', async () => {
		const told = vi.fn();
		const { unmount } = await render(OverlayCases, {
			overlay: { as: 'section', id: 'mine' },
			told
		});
		const drawn = document.getElementById('mine')!;
		expect(drawn.tagName).toBe('SECTION');
		expect(told).toHaveBeenCalledExactlyOnceWith(drawn);
		await unmount();
		expect(told).toHaveBeenLastCalledWith(null);
	});

	it('takes what it calls, and what it ignores, as they are when they count', async () => {
		const [first, second] = [vi.fn(), vi.fn()];
		const { rerender } = await render(OverlayCases, {
			overlay: { onEscape: first, onClickOutside: first }
		});
		await rerender({ overlay: { onEscape: second, onClickOutside: second } });
		await userEvent.keyboard('{Escape}');
		await userEvent.click(document.body, { position: { x: 900, y: 700 } });
		expect(first).not.toHaveBeenCalled();
		expect(second).toHaveBeenCalledTimes(2);
	});

	it('counts no click inside of it, or on what it ignores, as one outside', async () => {
		const told = vi.fn();
		await render(OverlayPage, { told });
		await button('open overlay').click();
		await page.getByText('Are you sure?').click();
		await button('More').click();
		await button('Inner button').click();
		expect(told).not.toHaveBeenCalled();
		// One the click is inside of keeps it from those opened before it.
		await page.getByText('Are you sure?').click();
		expect(names(told)).toEqual(['inner click']);
		await button('More').click();
		await button('outside').click();
		expect(names(told)).toEqual(['inner click', 'inner click', 'outer click']);
	});

	it('closes from the button that opens it, unless it counts that as a click outside', async () => {
		const { unmount } = await render(OverlayPage);
		await button('open overlay').click();
		await button('open overlay').click();
		await expect.element(dialog()).not.toBeInTheDocument();
		await unmount();
		await render(OverlayPage, { countTrigger: true });
		await button('open overlay').click();
		// It closes as the button goes down, and the click opens it again.
		await button('open overlay').click();
		await expect.element(dialog()).toBeVisible();
	});

	it('leaves the focus where a click outside puts it', async () => {
		await render(OverlayPage);
		await button('open overlay').click();
		await button('outside').click();
		await expect.element(dialog()).not.toBeInTheDocument();
		await expect.element(button('outside')).toHaveFocus();
	});

	it('hands focus back only as it closes, and to what returnFocusRef is by then', async () => {
		const { rerender } = await render(OverlayPage, { open: true });
		await expect.element(button('Cancel')).toHaveFocus();
		(button('Confirm').element() as HTMLElement).focus();
		await rerender({ overlay: { preventFocusOnOpen: true } });
		await expect.element(button('Confirm')).toHaveFocus();
		await rerender({ returnTo: 'outside' });
		await expect.element(button('Confirm')).toHaveFocus();
		await userEvent.keyboard('{Escape}');
		await expect.element(dialog()).not.toBeInTheDocument();
		await expect.element(button('outside')).toHaveFocus();
	});

	it('moves focus into it once preventFocusOnOpen goes, and leaves it there', async () => {
		const { rerender } = await render(OverlayPage, {
			open: true,
			overlay: { preventFocusOnOpen: true }
		});
		expect(document.activeElement).toBe(document.body);
		await rerender({ overlay: {} });
		await expect.element(button('Cancel')).toHaveFocus();
		(button('More').element() as HTMLElement).focus();
		await rerender({ focusConfirm: true });
		await expect.element(button('More')).toHaveFocus();
	});

	it('keeps its focus, its height and its slide as another of its props changes', async () => {
		const overlay: OverlayCase = { height: 'initial', anchorSide: 'outside-bottom' };
		const animate = vi.spyOn(Element.prototype, 'animate');
		const { rerender } = await render(OverlayPage, { open: true, overlay });
		(button('More').element() as HTMLElement).focus();
		// Not its box, which the slide moves.
		const height = drawnOverlay().offsetHeight;
		page.getByText('Are you sure?').element().append(document.createElement('br'), 'Really?');
		await rerender({ overlay: { ...overlay, title: 'Mine' } });
		expect(drawnOverlay().title).toBe('Mine');
		await expect.element(button('More')).toHaveFocus();
		expect(drawnOverlay().offsetHeight).toBe(height);
		expect(animate).toHaveBeenCalledOnce();
	});

	it('closes without an element to hand focus back to', async () => {
		await render(OverlayPage, { open: true, returnTo: 'none' });
		await userEvent.keyboard('{Escape}');
		await expect.element(dialog()).not.toBeInTheDocument();
		expect(document.activeElement).toBe(document.body);
	});

	it('is drawn, with the focus in it, once a page the server drew is hydrated', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		const app = hydrate(OverlayPage as Component<object>, { target, props: { open: true } });
		await tick();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		await expect.element(dialog()).toBeVisible();
		await expect.element(button('Cancel')).toHaveFocus();
		await unmountApp(app);
		target.remove();
	});
});
