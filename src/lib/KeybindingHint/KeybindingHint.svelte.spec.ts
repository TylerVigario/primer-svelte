// @primer/react 38.50.0's own tests (packages/react/src/KeybindingHint/KeybindingHint.test.tsx), and
// tests of how it is drawn, beside Primer's own markup and stylesheets.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { isMacOS } from '@primer/behaviors/utils';
import { flushSync, hydrate, unmount } from 'svelte';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import serverMarkup from '../../testing/KeybindingHint.server.txt?raw';
import { asDrawn, asPorted, hints, primerMarkup } from '../../testing/KeybindingHintMarkup.js';
import primerStyles from '../../testing/KeybindingHintPrimer.css?raw';
import KeybindingHint from './KeybindingHint.svelte';
import KeybindingHintOn from './KeybindingHintOn.test.svelte';
import type { Platform } from './platform.js';
import type { KeybindingHintProps } from './types.js';

vi.mock(import('@primer/behaviors/utils'), { spy: true });

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
});

afterEach(() => {
	for (const name of ['data-color-mode', 'data-light-theme'])
		document.documentElement.removeAttribute(name);
	vi.restoreAllMocks();
});

// Has the browser say it is on a platform.
function pretend(platform: string, userAgent = '') {
	vi.mocked(isMacOS).mockReturnValue(platform.startsWith('Mac'));
	vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);
	vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
}

describe('KeybindingHint', () => {
	it('renders data-component="KeybindingHint" on the root element', async () => {
		await render(KeybindingHint, { keys: 'Control' });
		await expect
			.element(page.getByTestId('keybinding-hint'))
			.toHaveAttribute('data-component', 'KeybindingHint');
	});

	it('renders condensed keys by default', async () => {
		await render(KeybindingHint, { keys: 'Shift+Control+Function+PageUp' });
		for (const icon of ['⇧', '⌃', 'Fn', 'PgUp']) {
			const el = page.getByText(icon, { exact: true });
			await expect.element(el).toBeVisible();
			await expect.element(el).toHaveAttribute('aria-hidden');
		}
	});

	it('renders accessible key descriptions', async () => {
		await render(KeybindingHint, { format: 'condensed', keys: 'Control+Shift+{' });
		for (const name of ['control', 'shift', 'left curly brace']) {
			const el = page.getByText(name, { exact: true });
			await expect.element(el).toBeInTheDocument();
			await expect.element(el).not.toHaveAttribute('aria-hidden');
		}
	});

	it('renders key names in full format', async () => {
		await render(KeybindingHint, { format: 'full', keys: 'Shift+Control+Function+ArrowUp' });
		for (const name of ['Shift', 'Control', 'Function', 'Up Arrow']) {
			const el = page.getByText(name, { exact: true });
			await expect.element(el).toBeVisible();
			await expect.element(el).toHaveAttribute('aria-hidden');
		}
	});

	it('sorts modifier keys', async () => {
		await render(KeybindingHint, { format: 'full', keys: 'Shift+Control+PageUp+Function' });
		const namesInOrder = ['Control', 'Shift', 'Function', 'Page Up'];
		const names = page
			.getByText(/^(Control|Shift|Function|Page Up)$/)
			.elements()
			.map((el) => el.textContent);
		expect(names).toEqual(namesInOrder);
	});

	it.each<{ platform: Platform; expected: string[] }>([
		{ platform: 'apple', expected: ['Control', 'Command', 'Command', 'Option', 'Shift', 'K'] },
		{ platform: 'windows', expected: ['Control', 'Control', 'Windows', 'Alt', 'Shift', 'K'] },
		{ platform: 'other', expected: ['Control', 'Control', 'Meta', 'Alt', 'Shift', 'K'] }
	])('sorts Mod like its resolved modifier on $platform', async ({ platform, expected }) => {
		await render(KeybindingHintOn, {
			platform,
			format: 'full',
			keys: 'Meta+Shift+mOd+Alt+Control+K'
		});
		const names = page
			.getByText(/^(Command|Control|Windows|Meta|Alt|Option|Shift|K)$/)
			.elements()
			.filter((el) => el.hasAttribute('aria-hidden'))
			.map((el) => el.textContent);
		expect(names).toEqual(expected);
	});

	it('capitalizes other keys', async () => {
		await render(KeybindingHint, { format: 'condensed', keys: 'control+a' });
		for (const key of ['⌃', 'A'])
			await expect.element(page.getByText(key, { exact: true })).toBeInTheDocument();
	});

	it.each([
		['Plus', '+'],
		['Space', '␣']
	])('renders %s as symbol in condensed mode', async (name, symbol) => {
		await render(KeybindingHint, { format: 'condensed', keys: name });
		await expect.element(page.getByText(symbol, { exact: true })).toBeInTheDocument();
	});

	it.each(['Plus', 'Space'])('renders %s as name in full format', async (name) => {
		await render(KeybindingHint, { format: 'full', keys: name });
		await expect.element(page.getByText(name, { exact: true })).toBeInTheDocument();
	});

	it('does not render plus signs in condensed mode', async () => {
		await render(KeybindingHint, { format: 'condensed', keys: 'control+b' });
		await expect.element(page.getByText('+', { exact: true })).not.toBeInTheDocument();
	});

	it('renders plus signs between keys in full format', async () => {
		await render(KeybindingHint, { format: 'full', keys: 'control+b' });
		const plus = page.getByText('+', { exact: true });
		await expect.element(plus).toBeVisible();
		await expect.element(plus).toHaveAttribute('aria-hidden');
	});

	it('renders sequences separated by hidden "then"', async () => {
		await render(KeybindingHint, { keys: 'Mod+A F', format: 'full' });
		const el = page.getByText('then', { exact: true });
		await expect.element(el).toBeInTheDocument();
		await expect.element(el).not.toHaveAttribute('aria-hidden');
	});

	it('accepts className prop', async () => {
		await render(KeybindingHint, { keys: 'Control', class: 'test-class' });
		await expect.element(page.getByTestId('keybinding-hint')).toHaveClass('test-class');
	});
});

describe("KeybindingHint, beyond Primer's tests", () => {
	it.each([
		['a Mac', 'MacIntel', '', 'command k'],
		['an iPhone', 'iPhone', '', 'command k'],
		['an iPad that hides its platform', '', 'Mozilla/5.0 (iPad; CPU OS 18_0)', 'command k'],
		['Windows', 'Win32', '', 'Windows k'],
		['Linux', 'Linux x86_64', '', 'meta k']
	])('names the keys of %s', async (_, platform, userAgent, name) => {
		pretend(platform, userAgent);
		const { container } = await render(KeybindingHint, { keys: 'Meta+K' });
		const names = [...container.querySelectorAll('.InternalVisuallyHidden')];
		expect(names.map((element) => element.textContent).join(' ')).toBe(name);
	});

	it('follows its props', async () => {
		const { container, rerender } = await render(KeybindingHintOn, {
			...hints.sequence,
			platform: 'other'
		});
		for (const shape of ['full', 'smallOnEmphasis', 'onPrimary', 'sequenceFull', 'key']) {
			await rerender({ format: undefined, variant: undefined, size: undefined, ...hints[shape] });
			expect(withAttributesInOrder(asDrawn(container.innerHTML)), shape).toBe(
				withAttributesInOrder(asPorted(primerMarkup.other[shape]))
			);
		}
	});

	it("is styled as Primer's", async () => {
		const sheet = Object.assign(document.createElement('style'), {
			// A page may style the elements itself, and the hint sets that right.
			textContent: `
				kbd { padding: 9px; overflow: hidden; font-size: 30px; line-height: 3; color: red; }
				span { font-weight: 700; vertical-align: top; box-shadow: 0 0 1px red; }
				${primerStyles}`
		});
		document.head.append(sheet);
		const theirs = document.body.appendChild(document.createElement('div'));
		for (const [shape, props] of Object.entries(hints)) {
			const { container, unmount } = await render(KeybindingHintOn, {
				...props,
				platform: 'other'
			});
			theirs.innerHTML = primerMarkup.other[shape];
			const expected = [...theirs.querySelectorAll('kbd, [data-kbd-chord], [aria-hidden]')];
			const drawn = [...container.querySelectorAll('kbd, [data-kbd-chord], [aria-hidden]')];
			expect(drawn.length, shape).toBe(expected.length);
			drawn.forEach((element, index) => {
				const [ours, primers] = [getComputedStyle(element), getComputedStyle(expected[index])];
				for (const name of primers) {
					// What `dir` does for the text around it.
					if (name === 'unicode-bidi' && element.tagName === 'KBD') continue;
					expect(ours.getPropertyValue(name), `${shape}: ${name}`).toBe(
						primers.getPropertyValue(name)
					);
				}
			});
			await unmount();
		}
		theirs.remove();
		sheet.remove();
	});

	it.each<[string, KeybindingHintProps, string]>([
		['a chord', { keys: 'Control+Shift+K' }, '⌃ ⇧ K'],
		['a sequence', { keys: 'Control+x y' }, '⌃ X Y'],
		['names', { keys: 'Control+Shift+K', format: 'full' }, 'Control + Shift + K'],
		['a sequence of names', { keys: 'Control+x y', format: 'full' }, 'Control + X Y']
	])('has its keys left to right in either direction of text: %s', async (_, props, shown) => {
		for (const dir of ['ltr', 'rtl']) {
			const target = document.body.appendChild(document.createElement('div'));
			target.dir = dir;
			const { container, unmount } = await render(KeybindingHint, { target, props });
			const keys = [...container.querySelectorAll('[aria-hidden]')].map((key) => ({
				text: key.textContent.trim(),
				left: key.getBoundingClientRect().left
			}));
			const fromTheLeft = keys.sort((a, b) => a.left - b.left).map(({ text }) => text);
			expect(fromTheLeft.join(' '), dir).toBe(shown);
			await unmount();
			target.remove();
		}
	});

	it('takes over what the server drew, and names the keys of the platform it is seen on', async () => {
		pretend('MacIntel');
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const elements = [...target.querySelectorAll('*')];
		const app = hydrate(KeybindingHint, { target, props: { keys: 'Meta+Mod+Alt+K x' } });
		flushSync();
		expect([...target.querySelectorAll('*')]).toEqual(elements);
		const shown = [...target.querySelectorAll('[aria-hidden]')].map((key) => key.textContent);
		expect(shown).toEqual(['⌘', '⌘', '⌥', 'K', 'X']);
		await unmount(app);
		target.remove();
	});
});
