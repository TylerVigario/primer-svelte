// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/KeybindingHint/platform.ts, in github.com/primer/react.
//
// It departs from Primer only in that the server's answer is told from the browser's by esm-env, where
// React asks for one of each: Svelte puts the text of what it hydrates right by itself.
import { isMacOS } from '@primer/behaviors/utils';
import { BROWSER } from 'esm-env';
import { createContext } from 'svelte';

/**
 * The platform categories that affect how keyboard shortcut keys are displayed.
 *
 * - `apple`: Apple platforms (macOS and iOS/iPadOS), which use the Command and Option keys.
 * - `windows`: Windows, which uses the Windows (Meta) key.
 * - `other`: Any other platform (e.g. Linux, Android), where the Meta key does not map to a
 *   consistent label.
 */
export type Platform = 'apple' | 'windows' | 'other';

/** Detects iOS/iPadOS, in addition to macOS, which is detected separately. */
const isIOS = () =>
	/iphone|ipad|ipod/i.test(navigator.platform) || /iphone|ipad|ipod/i.test(navigator.userAgent);

const isWindows = () => /^win/i.test(navigator.platform);

const [getOverride, setOverride, hasOverride] = createContext<Platform>();

/** Sets the platform of the hints in a component, in place of the one detected, for the tests. */
export const overridePlatform = setOverride;

/**
 * The platform whose keys to show: the browser's, and `'other'` on the server, which can't tell. To be
 * called while a component is being set up.
 */
export function getPlatform(): Platform {
	if (hasOverride()) return getOverride();
	if (!BROWSER) return 'other';
	if (isMacOS() || isIOS()) return 'apple';
	return isWindows() ? 'windows' : 'other';
}
