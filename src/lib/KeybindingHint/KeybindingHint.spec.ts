import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import {
	asDrawn,
	asPorted,
	hints,
	platforms,
	primerMarkup
} from '../../testing/KeybindingHintMarkup.js';
import * as experimental from '../experimental/index.js';
import * as entry from '../index.js';
import { getAccessibleKeybindingHintString } from './getAccessibleKeybindingHintString.js';
import KeybindingHint from './KeybindingHint.svelte';
import KeybindingHintOn from './KeybindingHintOn.test.svelte';
import type { Platform } from './platform.js';

describe('KeybindingHint, drawn on the server', () => {
	it("is exported from the package's experimental entry, and not from its main one", () => {
		expect(experimental.KeybindingHint).toBe(KeybindingHint);
		expect(experimental.getAccessibleKeybindingHintString).toBe(getAccessibleKeybindingHintString);
		expect(entry).not.toHaveProperty('KeybindingHint');
		expect(entry).not.toHaveProperty('getAccessibleKeybindingHintString');
	});

	it.each(platforms)('has a case for each of the shapes Primer drew: %s', (platform) => {
		expect(Object.keys(hints)).toEqual(Object.keys(primerMarkup[platform]));
	});

	describe.each(platforms)("draws Primer's markup on %s", (platform) => {
		it.each(Object.entries(hints))('%s', (shape, props) => {
			const { body } = render(KeybindingHintOn, { props: { ...props, platform } });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[platform][shape]))
			);
		});
	});

	it("names no platform's keys, not knowing which it is seen on", () => {
		const props = { keys: 'Meta+Mod+Alt+K x' };
		const { body } = render(KeybindingHint, { props });
		expect(body).toBe(render(KeybindingHintOn, { props: { ...props, platform: 'other' } }).body);
	});

	// The browser's tests hydrate it.
	it('draws a sequence', async () => {
		const { body } = render(KeybindingHint, { props: { keys: 'Meta+Mod+Alt+K x' } });
		await expect(body).toMatchFileSnapshot('../../testing/KeybindingHint.server.txt');
	});
});

// @primer/react 38.50.0's own tests (packages/react/src/KeybindingHint/KeybindingHint.test.tsx).
describe('getAccessibleKeybindingHintString', () => {
	it('returns full readable key names', () =>
		expect(getAccessibleKeybindingHintString('{', false)).toBe('left curly brace'));

	it('joins keys in a chord with space', () =>
		expect(getAccessibleKeybindingHintString('Command+U', false)).toBe('command u'));

	it('sorts modifiers in standard order', () =>
		expect(getAccessibleKeybindingHintString('Alt+Shift+Command+%', false)).toBe(
			'alt shift command percent'
		));

	it.each<{ platform: Platform; expected: string }>([
		{ platform: 'apple', expected: 'control command command option shift k then command shift p' },
		{ platform: 'windows', expected: 'control control Windows alt shift k then control shift p' },
		{ platform: 'other', expected: 'control control meta alt shift k then control shift p' }
	])('sorts Mod in accessible sequences on $platform', ({ platform, expected }) => {
		expect(
			getAccessibleKeybindingHintString('Meta+Shift+mOd+Alt+Control+K Shift+Mod+P', platform)
		).toBe(expected);
	});

	it('joins chords in a sequence with "then"', () =>
		expect(getAccessibleKeybindingHintString('Alt+9 x y', false)).toBe('alt 9 then x then y'));

	it('returns "command" for "mod" on MacOS', () =>
		expect(getAccessibleKeybindingHintString('Mod+x', true)).toBe('command x'));

	it('returns "control" for "mod" on non-MacOS', () =>
		expect(getAccessibleKeybindingHintString('Mod+x', false)).toBe('control x'));

	it('returns "command" for "mod" on Apple platforms', () =>
		expect(getAccessibleKeybindingHintString('Mod+x', 'apple')).toBe('command x'));

	it('returns "control" for "mod" on non-Apple platforms', () => {
		expect(getAccessibleKeybindingHintString('Mod+x', 'windows')).toBe('control x');
		expect(getAccessibleKeybindingHintString('Mod+x', 'other')).toBe('control x');
	});

	it('returns "command" for "meta" on Apple platforms', () =>
		expect(getAccessibleKeybindingHintString('Meta+x', 'apple')).toBe('command x'));

	it('returns "Windows" for "meta" on Windows', () =>
		expect(getAccessibleKeybindingHintString('Meta+x', 'windows')).toBe('Windows x'));

	it('returns "meta" for "meta" on other platforms', () =>
		expect(getAccessibleKeybindingHintString('Meta+x', 'other')).toBe('meta x'));

	it('returns "option" for "alt" on Apple platforms and "alt" elsewhere', () => {
		expect(getAccessibleKeybindingHintString('Alt+x', 'apple')).toBe('option x');
		expect(getAccessibleKeybindingHintString('Alt+x', 'windows')).toBe('alt x');
		expect(getAccessibleKeybindingHintString('Alt+x', 'other')).toBe('alt x');
	});
});
