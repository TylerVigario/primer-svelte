// @primer/react 38.50.0's own tests of a PageLayout whose pane or sidebar can be resized
// (packages/react/src/PageLayout/PageLayout.test.tsx and usePaneWidth.test.ts), but for those of how
// React draws and of the helpers Primer exports, and tests of where the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/PageLayoutResizable.server.txt?raw';
import { layouts, type PageLayoutCase } from '../../testing/PageLayoutMarkup.js';
import { PageLayout } from './index.js';
import PageLayoutBound from './PageLayoutBound.test.svelte';
import PageLayoutCases from './PageLayoutCases.test.svelte';
import type { PageLayoutPaneProps, PageLayoutSidebarProps } from './types.js';

type Part = 'Pane' | 'Sidebar';
type Beside = Pick<
	PageLayoutPaneProps & PageLayoutSidebarProps,
	'width' | 'minWidth' | 'widthStorageKey' | 'currentWidth' | 'onResizeEnd' | 'resizable'
> & { position?: 'start' | 'end' };

const custom = { min: '256px', default: '296px', max: '768px' } as const;
const parts: Part[] = ['Pane', 'Sidebar'];

const pageSheet = Object.assign(document.createElement('style'), {
	textContent: '* { box-sizing: border-box; } body { margin: 0; }'
});

const slider = () => page.getByRole('slider').element() as HTMLElement;
const beside = (part: Part) => document.querySelector<HTMLElement>(`.${part}`)!;
const widthOf = (part: Part) => Math.round(beside(part).getBoundingClientRect().width);
const saysOf = (name: string) => slider().getAttribute(`aria-value${name}`);
// What is held still while a part is being resized.
const contentOf = (part: Part) =>
	document.querySelector(part === 'Pane' ? '.ContentWrapper' : '.PageLayoutWrapper')!;

const propsFor = (part: Part, props: Beside = {}): PageLayoutCase => ({
	content: {},
	[part === 'Pane' ? 'pane' : 'sidebar']: { resizable: true, ...props }
});
const draw = (part: Part, props?: Beside) => render(PageLayoutCases, propsFor(part, props));

function point(type: string, clientX = 0, more: PointerEventInit = {}) {
	slider().dispatchEvent(
		new PointerEvent(type, { clientX, pointerId: 1, bubbles: true, cancelable: true, ...more })
	);
	flushSync();
}

function drag(...to: number[]) {
	point('pointerdown', 500);
	for (const x of to) point('pointermove', 500 + x);
	point('lostpointercapture');
}

function press(type: 'keydown' | 'keyup', key: string) {
	slider().dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
	flushSync();
}

beforeEach(async () => {
	document.head.append(pageSheet);
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	localStorage.clear();
	await page.viewport(1600, 800);
});

afterEach(() => {
	pageSheet.remove();
	localStorage.clear();
	for (const name of ['dir', 'data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	vi.restoreAllMocks();
});

describe('PageLayout', () => {
	it('renders data-component for DragHandle when pane is resizable', async () => {
		const { container } = await draw('Pane');
		expect(container.querySelector('[data-component="PageLayout.DragHandle"]')).toBeInTheDocument();
	});

	it('should be resizable if `resizable` is set correctly', async () => {
		await draw('Pane');
		expect(widthOf('Pane')).toBe(296);
		slider().focus();
		await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
		expect(widthOf('Pane')).toBe(305);
	});

	it.each(parts)('should set optimization styles during pointer drag: %s', async (part) => {
		await draw(part, { width: custom });
		for (const element of [contentOf(part), beside(part)])
			expect(element).not.toHaveAttribute('data-dragging');
		point('pointerdown', 300);
		expect(contentOf(part)).toHaveAttribute('data-dragging', 'true');
		expect(beside(part)).toHaveAttribute('data-dragging', 'true');
		// Primer's stylesheet has no rule for what is beside a sidebar.
		for (const element of part === 'Pane' ? [contentOf(part), beside(part)] : [beside(part)]) {
			expect(getComputedStyle(element).pointerEvents).toBe('none');
			// Browsers write it in full or in short.
			expect(getComputedStyle(element).contain).toMatch(/^(layout style paint|content)$/);
		}
		point('lostpointercapture');
		for (const element of [contentOf(part), beside(part)])
			expect(element).not.toHaveAttribute('data-dragging');
	});

	it.each(parts)('should set optimization styles during keyboard resize: %s', async (part) => {
		await draw(part, { width: custom });
		slider().focus();
		await userEvent.keyboard('{ArrowRight>}');
		expect(contentOf(part)).toHaveAttribute('data-dragging', 'true');
		expect(beside(part)).toHaveAttribute('data-dragging', 'true');
		await userEvent.keyboard('{/ArrowRight}');
		expect(contentOf(part)).not.toHaveAttribute('data-dragging');
		expect(beside(part)).not.toHaveAttribute('data-dragging');
	});

	it('should not add will-change during drag', async () => {
		await draw('Pane');
		point('pointerdown', 300);
		expect(getComputedStyle(beside('Pane')).willChange).toBe('auto');
	});

	it('SidebarWrapper should prevent shrinking', async () => {
		const { container } = await draw('Sidebar', { width: custom });
		expect(getComputedStyle(container.querySelector('.SidebarWrapper')!).flexShrink).toBe('0');
	});

	it.each(parts)('uses controlled `currentWidth` when provided: %s', async (part) => {
		await draw(part, { currentWidth: 400, onResizeEnd: vi.fn() });
		expect(widthOf(part)).toBe(400);
		expect(saysOf('now')).toBe('400');
		expect(saysOf('text')).toBe('Pane width 400 pixels');
	});

	it.each(parts)('invokes onResizeEnd after a keyboard resize gesture: %s', async (part) => {
		const onResizeEnd = vi.fn();
		await draw(part, { currentWidth: 300, onResizeEnd });
		slider().focus();
		await userEvent.keyboard('{ArrowRight}');
		expect(onResizeEnd.mock.calls).toEqual([[303]]);
	});
});

describe('usePaneWidth', () => {
	describe('initialization', () => {
		it.each([
			['small', 256],
			['medium', 296],
			['large', 320],
			[{ min: '200px', default: '350px', max: '500px' }, 350]
		] as const)('should initialize with the default width of %o', async (width, expected) => {
			for (const part of parts) {
				const { unmount } = await draw(part, { width });
				expect([widthOf(part), saysOf('now')]).toEqual([expected, String(expected)]);
				await unmount();
			}
		});

		it('should restore width from localStorage on mount', async () => {
			localStorage.setItem('paneWidth', '400');
			await draw('Pane');
			expect([widthOf('Pane'), saysOf('now')]).toEqual([400, '400']);
		});

		it('should not restore from localStorage when not resizable', async () => {
			localStorage.setItem('paneWidth', '400');
			const { rerender } = await draw('Pane', { resizable: false });
			expect(widthOf('Pane')).toBe(296);
			await rerender(propsFor('Pane'));
			expect(widthOf('Pane')).toBe(296);
		});

		it.each(['invalid', '0', '-100', '', 'Infinity'])(
			'should ignore invalid localStorage values: %o',
			async (value) => {
				localStorage.setItem('paneWidth', value);
				await draw('Pane');
				expect(widthOf('Pane')).toBe(296);
			}
		);

		it('should round legacy float values from localStorage', async () => {
			localStorage.setItem('paneWidth', '423.7');
			await draw('Pane');
			expect(beside('Pane').style.getPropertyValue('--pane-width')).toBe('424px');
			expect([widthOf('Pane'), saysOf('now')]).toEqual([424, '424']);
		});

		it('should not use localStorage when onResizeEnd is provided', async () => {
			localStorage.setItem('paneWidth', '500');
			const onResizeEnd = vi.fn();
			await draw('Pane', { onResizeEnd });
			expect(widthOf('Pane')).toBe(296);
			drag(-104);
			expect(onResizeEnd.mock.calls).toEqual([[400]]);
			expect(widthOf('Pane')).toBe(400);
			expect(localStorage.getItem('paneWidth')).toBe('500');
		});

		it('should prefer currentWidth prop over localStorage', async () => {
			localStorage.setItem('paneWidth', '350');
			await draw('Pane', { currentWidth: 500 });
			expect(widthOf('Pane')).toBe(500);
		});

		it('should sync when currentWidth prop changes, and fall back to default when it is removed', async () => {
			const onResizeEnd = vi.fn();
			const { rerender } = await draw('Pane', { currentWidth: 400, onResizeEnd });
			await rerender(propsFor('Pane', { currentWidth: 500, onResizeEnd }));
			expect(widthOf('Pane')).toBe(500);
			await rerender(propsFor('Pane', { currentWidth: undefined, onResizeEnd }));
			expect(widthOf('Pane')).toBe(296);
			expect(onResizeEnd).not.toHaveBeenCalled();
		});

		it('should not sync width prop default when currentWidth prop is provided', async () => {
			const { rerender } = await draw('Pane', { width: 'medium', currentWidth: 400 });
			await rerender(propsFor('Pane', { width: 'large', currentWidth: 400 }));
			expect(widthOf('Pane')).toBe(400);
			slider().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
			flushSync();
			expect(widthOf('Pane')).toBe(320);
		});
	});

	describe('saveWidth', () => {
		it('should update the width and localStorage', async () => {
			const first = await draw('Pane', { widthStorageKey: 'other' });
			drag(-154.4);
			expect([widthOf('Pane'), localStorage.getItem('other')]).toEqual([450, '450']);
			expect(localStorage.getItem('paneWidth')).toBeNull();
			await first.unmount();
			await draw('Pane', { widthStorageKey: 'other' });
			expect(widthOf('Pane')).toBe(450);
		});

		it('should keep a sidebar in localStorage only under a key it is given', async () => {
			const { rerender } = await draw('Sidebar');
			drag(100);
			expect([widthOf('Sidebar'), localStorage.length]).toEqual([396, 0]);
			await rerender(propsFor('Sidebar', { widthStorageKey: 'side' }));
			drag(100);
			expect(localStorage.getItem('side')).toBe('496');
		});

		it('should handle localStorage errors gracefully', async () => {
			for (const name of ['getItem', 'setItem'] as const)
				vi.spyOn(Storage.prototype, name).mockImplementation(() => {
					throw new Error('refused');
				});
			await draw('Pane');
			drag(-104);
			expect(widthOf('Pane')).toBe(400);
		});

		it('should handle errors from onResizeEnd gracefully', async () => {
			const onResizeEnd = vi.fn(() => {
				throw new Error('Consumer error');
			});
			const thrown = vi.fn((event: Event) => event.preventDefault());
			window.addEventListener('error', thrown);
			await draw('Pane', { onResizeEnd });
			drag(-104);
			window.removeEventListener('error', thrown);
			expect(thrown).not.toHaveBeenCalled();
			expect(onResizeEnd).toHaveBeenCalledWith(400);
			expect(widthOf('Pane')).toBe(400);
		});
	});

	it('should go back to the default width when width prop changes', async () => {
		const { rerender } = await draw('Pane');
		drag(-104);
		await rerender(propsFor('Pane', { width: 'large' }));
		expect([widthOf('Pane'), saysOf('now')]).toEqual([320, '320']);
		drag(-80);
		await rerender(propsFor('Pane', { width: { min: '100px', default: '400px', max: '600px' } }));
		expect(widthOf('Pane')).toBe(400);
	});

	describe('the bounds', () => {
		it('should use minWidth prop for preset widths, and width.min for custom widths', async () => {
			const { rerender } = await draw('Pane', { minWidth: 200 });
			drag(500);
			expect([widthOf('Pane'), saysOf('now'), saysOf('min')]).toEqual([200, '200', '200']);
			expect(localStorage.getItem('paneWidth')).toBe('200');
			const width = { min: '150px', default: '300px', max: '400px' } as const;
			await rerender(propsFor('Pane', { width, minWidth: 200 }));
			drag(500);
			expect([widthOf('Pane'), saysOf('min')]).toEqual([150, '150']);
		});

		it('should use custom max for custom widths, regardless of viewport', async () => {
			await page.viewport(800, 800);
			await draw('Pane', { width: { min: '150px', default: '300px', max: '400px' } });
			drag(-500);
			expect([widthOf('Pane'), saysOf('max')]).toEqual([400, '400']);
		});

		it.each([
			[1600, 641],
			[1280, 321],
			[1279, 768],
			[800, 289]
		])('should calculate max based on viewport for preset widths: %i', async (width, max) => {
			await page.viewport(width, 800);
			await draw('Pane');
			drag(-2000);
			expect([widthOf('Pane'), saysOf('max'), saysOf('now')]).toEqual([max, `${max}`, `${max}`]);
			// With less room than its default width, it is as wide as it can be already.
			expect(localStorage.getItem('paneWidth')).toBe(max < 296 ? null : `${max}`);
		});

		it('should be minWidth when viewport is too small', async () => {
			await page.viewport(768, 800);
			await draw('Pane', { minWidth: 280 });
			expect([widthOf('Pane'), saysOf('max')]).toEqual([280, '280']);
		});

		it('should listen for resizes only where the viewport matters', async () => {
			const listen = vi.spyOn(window, 'addEventListener');
			const stop = vi.spyOn(window, 'removeEventListener');
			const resizes = (spy: typeof listen | typeof stop) =>
				spy.mock.calls.filter(([type]) => type === 'resize').length;
			const { rerender } = await draw('Pane', { width: custom });
			await rerender(propsFor('Pane', { resizable: false }));
			expect(resizes(listen)).toBe(0);
			await rerender(propsFor('Pane'));
			expect(resizes(listen)).toBe(1);
			await rerender({ pane: undefined });
			await expect.poll(() => resizes(stop)).toBe(1);
		});

		it('should keep drag containment when the viewport resizes during a drag', async () => {
			await draw('Pane');
			point('pointerdown', 500);
			await page.viewport(1400, 800);
			await expect.poll(() => saysOf('max')).toBe('441');
			expect(contentOf('Pane')).toHaveAttribute('data-dragging', 'true');
			point('lostpointercapture');
		});
	});

	describe('resizable toggling', () => {
		it('should preserve the width across resizable toggle', async () => {
			const { rerender } = await draw('Pane', { resizable: false });
			await rerender(propsFor('Pane'));
			expect(widthOf('Pane')).toBe(296);
			drag(-104);
			await rerender(propsFor('Pane', { resizable: false }));
			expect(widthOf('Pane')).toBe(296);
			expect(beside('Pane').getAttribute('style')).toBeFalsy();
			await rerender(propsFor('Pane'));
			expect(widthOf('Pane')).toBe(400);
		});

		it('should preserve controlled width across resizable toggle', async () => {
			const { rerender } = await draw('Pane', { currentWidth: 350 });
			await rerender(propsFor('Pane', { currentWidth: 350, resizable: false }));
			await rerender(propsFor('Pane', { currentWidth: 350 }));
			expect(widthOf('Pane')).toBe(350);
		});
	});
});

describe("resizing a PageLayout, beyond Primer's tests", () => {
	it('follows a real pointer, beyond the handle, and lets go of it', async () => {
		const onResizeEnd = vi.fn();
		await draw('Pane', { position: 'start', onResizeEnd });
		await userEvent.dragAndDrop(slider(), document.querySelector('.ContentWrapper')!, {
			sourcePosition: { x: 2, y: 5 },
			targetPosition: { x: 200, y: 5 },
			// The content takes no pointer while the pane is dragged, which Playwright would wait for.
			force: true
		});
		expect(onResizeEnd).toHaveBeenCalledTimes(1);
		const width = widthOf('Pane');
		expect(width).toBeGreaterThan(400);
		expect(onResizeEnd).toHaveBeenCalledWith(width);
		point('pointermove', 0);
		expect(widthOf('Pane')).toBe(width);
		expect(contentOf('Pane')).not.toHaveAttribute('data-dragging');
	});

	it('leaves text unselected, and the page where it is', async () => {
		await draw('Pane');
		const prevented = (event: Event) => {
			slider().dispatchEvent(event);
			return event.defaultPrevented;
		};
		const all = { bubbles: true, cancelable: true };
		expect(prevented(new PointerEvent('pointerdown', all))).toBe(true);
		for (const key of ['ArrowUp', 'ArrowDown'])
			expect(prevented(new KeyboardEvent('keydown', { key, ...all }))).toBe(true);
		expect(prevented(new KeyboardEvent('keydown', { key: 'Tab', ...all }))).toBe(false);
	});

	it('takes the main button only', async () => {
		await draw('Pane');
		point('pointerdown', 500, { button: 2 });
		point('pointermove', 400);
		expect(widthOf('Pane')).toBe(296);
		expect(contentOf('Pane')).not.toHaveAttribute('data-dragging');
	});

	it('is shown to be dragged, on hovering it and while dragging', async () => {
		await draw('Pane');
		const look = () => {
			const { opacity, backgroundColor } = getComputedStyle(slider(), '::before');
			return [opacity, backgroundColor];
		};
		const { cursor, touchAction } = getComputedStyle(slider());
		expect([cursor, touchAction]).toEqual(['col-resize', 'none']);
		// Safari before 27.3 has only this name for it.
		expect(getComputedStyle(slider()).getPropertyValue('-webkit-user-select')).toBe('none');
		const [opacity, colour] = look();
		expect(opacity).toBe('0');
		await userEvent.hover(slider());
		await expect.poll(() => look()[0]).toBe('1');
		await userEvent.unhover(slider());
		await expect.poll(() => look()[0]).toBe('0');
		point('pointerdown', 500);
		expect(look()[0]).toBe('1');
		expect(look()[1]).not.toBe(colour);
		point('lostpointercapture');
	});

	describe('the direction', () => {
		// Which way a drag of 40 pixels to the right changes the width.
		const cases = parts.flatMap((part) =>
			(['start', 'end'] as const).flatMap((position) =>
				(['ltr', 'rtl'] as const).map(
					(dir) =>
						[part, position, dir, (position === 'start') === (dir === 'ltr') ? 1 : -1] as const
				)
			)
		);

		it.each(cases)('follows the pointer: %s at the %s, %s', async (part, position, dir, sign) => {
			document.documentElement.dir = dir;
			await draw(part, { position, currentWidth: 400 });
			const from = slider().getBoundingClientRect().x;
			drag(40);
			expect(widthOf(part)).toBe(400 + sign * 40);
			expect(slider().getBoundingClientRect().x - from).toBeCloseTo(40, 0);
		});

		it.each([
			[{ regular: 'start' }, 1600, 1],
			[{ regular: 'end' }, 1600, -1],
			[{ narrow: 'start', regular: 'end', wide: 'start' }, 1600, 1],
			[{ narrow: 'start', regular: 'end', wide: 'start' }, 1200, -1]
		] as const)('follows the pointer with position=%o at %i', async (position, viewport, sign) => {
			await page.viewport(viewport, 800);
			await render(PageLayoutCases, {
				content: {},
				pane: { resizable: true, currentWidth: 400, position }
			});
			drag(40);
			expect(widthOf('Pane')).toBe(400 + sign * 40);
		});

		it.each([
			['Pane', 'start', 1, 1],
			['Pane', 'end', 1, 1],
			['Sidebar', 'start', 1, 1],
			// As in Primer, whose handle moves the way of the key here.
			['Sidebar', 'end', -1, -1]
		] as const)('of the arrow keys: %s at the %s', async (part, position, right, up) => {
			await draw(part, { position, currentWidth: 400 });
			const changes = (key: string) => {
				const before = widthOf(part);
				press('keydown', key);
				press('keyup', key);
				return widthOf(part) - before;
			};
			expect(changes('ArrowRight')).toBe(right * 3);
			expect(changes('ArrowLeft')).toBe(right * -3);
			expect(changes('ArrowUp')).toBe(up * 3);
			expect(changes('ArrowDown')).toBe(up * -3);
			expect(changes('Home')).toBe(0);
			document.documentElement.dir = 'rtl';
			expect(changes('ArrowRight')).toBe(right * -3);
			expect(changes('ArrowLeft')).toBe(right * 3);
			expect(changes('ArrowUp')).toBe(up * 3);
			expect(changes('ArrowDown')).toBe(up * -3);
		});
	});

	it("gives a sidebar all but 256 pixels of the viewport, and a custom one's maximum within them", async () => {
		await page.viewport(1280, 800);
		const { rerender } = await draw('Sidebar');
		drag(2000);
		expect([widthOf('Sidebar'), saysOf('max'), saysOf('now')]).toEqual([1024, '1024', '1024']);
		const width = { min: '200px', default: '300px', max: '600px' } as const;
		await rerender(propsFor('Sidebar', { width }));
		drag(2000);
		expect([widthOf('Sidebar'), saysOf('max')]).toEqual([600, '600']);
		await page.viewport(800, 800);
		await expect.poll(() => saysOf('max')).toBe('544');
		expect([widthOf('Sidebar'), saysOf('now')]).toEqual([544, '544']);
	});

	it('is as wide again once a viewport that had no room for it has', async () => {
		localStorage.setItem('paneWidth', '600');
		await draw('Pane');
		await page.viewport(1280, 800);
		await expect.poll(() => [widthOf('Pane'), saysOf('now')]).toEqual([321, '321']);
		await page.viewport(1600, 800);
		await expect.poll(() => [widthOf('Pane'), saysOf('now')]).toEqual([600, '600']);
		expect(localStorage.getItem('paneWidth')).toBe('600');
	});

	it('says a stored width as it is drawn, within its bounds, and drags it from there', async () => {
		await page.viewport(1280, 800);
		localStorage.setItem('paneWidth', '700');
		const { rerender } = await draw('Pane');
		expect([widthOf('Pane'), saysOf('now'), saysOf('text')]).toEqual([
			321,
			'321',
			'Pane width 321 pixels'
		]);
		press('keydown', 'ArrowLeft');
		press('keyup', 'ArrowLeft');
		expect([widthOf('Pane'), localStorage.getItem('paneWidth')]).toEqual([318, '318']);
		await rerender(propsFor('Pane', { currentWidth: 700 }));
		drag(10);
		expect([widthOf('Pane'), saysOf('now')]).toEqual([311, '311']);
		await rerender(propsFor('Pane', { currentWidth: 100 }));
		expect([widthOf('Pane'), saysOf('now')]).toEqual([256, '256']);
	});

	it.each(parts)('tells of a change only, not of a click: %s', async (part) => {
		const onResizeEnd = vi.fn();
		await draw(part, { onResizeEnd });
		await userEvent.click(slider());
		await userEvent.dblClick(slider());
		// A drag that isn't a whole pixel, and a key it has no room for.
		drag(0.3);
		expect(onResizeEnd).not.toHaveBeenCalled();
		press('keydown', 'ArrowRight');
		press('keydown', 'ArrowRight');
		expect(onResizeEnd).not.toHaveBeenCalled();
		press('keyup', 'ArrowRight');
		expect(onResizeEnd.mock.calls).toEqual([[302]]);
		await userEvent.dblClick(slider());
		expect(onResizeEnd.mock.calls).toEqual([[302], [296]]);
		expect(widthOf(part)).toBe(296);
	});

	it('follows the pointer within a pixel, and says and tells of whole ones', async () => {
		const onResizeEnd = vi.fn();
		await draw('Sidebar', { onResizeEnd });
		point('pointerdown', 500);
		point('pointermove', 520.4);
		expect(beside('Sidebar').getBoundingClientRect().width).toBeCloseTo(316.4, 1);
		expect([saysOf('now'), saysOf('text')]).toEqual(['316', 'Pane width 316 pixels']);
		point('lostpointercapture');
		expect(onResizeEnd.mock.calls).toEqual([[316]]);
		expect(widthOf('Sidebar')).toBe(316);
	});

	it('stores the width it goes back to by a double click', async () => {
		localStorage.setItem('paneWidth', '400');
		await draw('Pane');
		await userEvent.dblClick(slider());
		expect([widthOf('Pane'), localStorage.getItem('paneWidth')]).toEqual([296, '296']);
	});

	it('is over once focus leaves with a key held', async () => {
		const onResizeEnd = vi.fn();
		await draw('Pane', { onResizeEnd });
		slider().focus();
		press('keydown', 'ArrowRight');
		expect(contentOf('Pane')).toHaveAttribute('data-dragging', 'true');
		slider().blur();
		flushSync();
		expect(contentOf('Pane')).not.toHaveAttribute('data-dragging');
		expect(beside('Pane')).not.toHaveAttribute('data-dragging');
		expect(onResizeEnd.mock.calls).toEqual([[299]]);
		press('keyup', 'ArrowRight');
		expect(onResizeEnd).toHaveBeenCalledTimes(1);
	});

	it('goes on with a drag when a key is let go, or focus leaves, meanwhile', async () => {
		await draw('Pane');
		slider().focus();
		point('pointerdown', 500);
		press('keydown', 'ArrowRight');
		press('keyup', 'ArrowRight');
		slider().blur();
		point('pointermove', 400);
		expect(widthOf('Pane')).toBe(396);
		expect(contentOf('Pane')).toHaveAttribute('data-dragging', 'true');
		point('pointerup');
		expect(contentOf('Pane')).not.toHaveAttribute('data-dragging');
	});

	it.each([
		['Pane', { pane: undefined }],
		['Pane', { pane: { resizable: false } }],
		['Sidebar', { sidebar: undefined }],
		['Sidebar', { sidebar: { resizable: false } }]
	] as const)('is over once the handle of its %s is gone: %o', async (part, props) => {
		const onResizeEnd = vi.fn();
		const { rerender } = await draw(part, { onResizeEnd });
		point('pointerdown', 500);
		point('pointermove', part === 'Pane' ? 480 : 520);
		expect(contentOf(part)).toHaveAttribute('data-dragging', 'true');
		await rerender(props);
		expect(onResizeEnd.mock.calls).toEqual([[316]]);
		expect(contentOf(part)).not.toHaveAttribute('data-dragging');
		expect(beside(part)?.hasAttribute('data-dragging') ?? false).toBe(false);
	});

	it.each(parts)('takes a part outside a PageLayout: %s', async (part) => {
		await (part === 'Pane'
			? render(PageLayout.Pane, { resizable: true })
			: render(PageLayout.Sidebar, { resizable: true }));
		press('keydown', 'ArrowRight');
		expect(beside(part).style.getPropertyValue('--pane-width')).toBe('299px');
	});

	describe('its `currentWidth` bound', () => {
		it.each(parts)('hands the new width over when a drag ends: %s', async (part) => {
			let width = $state<number | undefined>(400);
			const set = vi.fn((next: number | undefined) => (width = next));
			await render(PageLayoutBound, { part, widthStorageKey: 'kept', get: () => width, set });
			const right = part === 'Pane' ? -1 : 1;
			point('pointerdown', 500);
			point('pointermove', 500 + right * 20);
			point('pointermove', 500 + right * 50);
			expect(widthOf(part)).toBe(450);
			expect(set).not.toHaveBeenCalled();
			point('lostpointercapture');
			expect(set.mock.calls).toEqual([[450]]);
			expect(localStorage.length).toBe(0);
			width = 500;
			flushSync();
			expect([widthOf(part), saysOf('now')]).toEqual([500, '500']);
			await userEvent.dblClick(slider());
			expect(width).toBe(296);
			width = undefined;
			flushSync();
			expect(widthOf(part)).toBe(296);
		});

		it('calls `onResizeEnd` too, after it', async () => {
			let width = $state<number | undefined>(400);
			const onResizeEnd = vi.fn((next: number) => {
				expect(width).toBe(next);
			});
			const set = (next: number | undefined) => (width = next);
			await render(PageLayoutBound, { part: 'Pane', get: () => width, set, onResizeEnd });
			drag(-10);
			expect(onResizeEnd.mock.results).toEqual([{ type: 'return', value: undefined }]);
		});

		it('keeps its own width in localStorage until the app has one', async () => {
			localStorage.setItem('paneWidth', '350');
			let width = $state<number | undefined>();
			const set = vi.fn((next: number | undefined) => (width = next));
			await render(PageLayoutBound, { part: 'Pane', get: () => width, set });
			expect(widthOf('Pane')).toBe(350);
			expect(set).not.toHaveBeenCalled();
			drag(-10);
			expect([width, localStorage.getItem('paneWidth')]).toEqual([360, '360']);
			width = 400;
			flushSync();
			expect(widthOf('Pane')).toBe(400);
			drag(-10);
			expect([width, localStorage.getItem('paneWidth')]).toEqual([410, '360']);
		});

		it('takes back a width it handed over when its default changes', async () => {
			let width = $state<number | undefined>();
			const bound = {
				part: 'Pane',
				get: () => width,
				set: (next?: number) => (width = next)
			} as const;
			const { rerender } = await render(PageLayoutBound, { ...bound, width: 'medium' });
			drag(-104);
			expect(width).toBe(400);
			await rerender({ width: 'large' });
			expect([widthOf('Pane'), width]).toEqual([320, undefined]);
			width = 500;
			flushSync();
			await rerender({ width: 'small' });
			expect([widthOf('Pane'), width]).toEqual([500, 500]);
		});

		it('is as wide as the app says, when it wants another width', async () => {
			let width = $state<number | undefined>(400);
			const set = (next: number | undefined) => (width = next && Math.min(next, 420));
			await render(PageLayoutBound, { part: 'Pane', get: () => width, set });
			drag(-100);
			expect([widthOf('Pane'), saysOf('now')]).toEqual([420, '420']);
			drag(-100);
			expect([widthOf('Pane'), saysOf('now')]).toEqual([420, '420']);
		});
	});

	it('takes over what the server drew, with the stored width', async () => {
		localStorage.setItem('paneWidth', '420');
		const warn = vi.spyOn(console, 'warn');
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		expect([widthOf('Pane'), saysOf('now')]).toEqual([296, '296']);
		const app = hydrate(PageLayoutCases, { target, props: layouts.resizable });
		flushSync();
		expect(warn).not.toHaveBeenCalled();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		expect([widthOf('Pane'), saysOf('now'), saysOf('max')]).toEqual([420, '420', '641']);
		await unmount(app);
		target.remove();
	});
});
