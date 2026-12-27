// Test helpers, outside the package: what Primer draws for a KeybindingHint, and how to compare it with
// what the port draws.
import type { Platform } from '../lib/KeybindingHint/platform.js';
import type { KeybindingHintProps } from '../lib/KeybindingHint/types.js';
import markup from './KeybindingHintMarkup.json';
import { withoutComments } from './RadioGroupMarkup.js';

export const platforms: Platform[] = ['apple', 'windows', 'other'];

/**
 * The markup Primer React 38.50.0 draws in Chromium on each platform, for each case in `hints`. It
 * logged nothing.
 */
export const primerMarkup: Record<Platform, Record<string, string>> = markup;

export const hints: Record<string, KeybindingHintProps> = {
	key: { keys: 'Control' },
	chord: { keys: 'Shift+Control+Function+PageUp' },
	sorted: { keys: 'Meta+Shift+mOd+Alt+Control+K' },
	sequence: { keys: 'Mod+x y z' },
	full: { keys: 'Mod+Shift+K', format: 'full' },
	sequenceFull: { keys: 'Mod+A F', format: 'full' },
	symbols: { keys: 'Plus Space + { ArrowUp Escape' },
	symbolsFull: { keys: 'Plus Space { ArrowUp Escape', format: 'full' },
	onEmphasis: { keys: 'Mod+K', variant: 'onEmphasis' },
	onPrimary: { keys: 'Mod+K', variant: 'onPrimary' },
	small: { keys: 'Mod+K', size: 'small' },
	smallOnEmphasis: { keys: 'Mod+K', size: 'small', variant: 'onEmphasis' },
	className: { keys: 'Control', class: 'mine' },
	empty: { keys: '' },
	named: {
		keys: 'alt control shift meta mod pageup pagedown arrowup arrowdown arrowleft arrowright plus backspace delete space tab enter escape function capslock insert printscreen ` ~ ! @ # $ % ^ & * ( ) _ - = [ { ] } \\ | ; : \' " , < . > / ?'
	},
	namedFull: {
		keys: 'alt control shift meta mod pageup pagedown arrowup arrowdown arrowleft arrowright plus backspace delete space tab enter escape function capslock insert printscreen ` ~ ! @ # $ % ^ & * ( ) _ - = [ { ] } \\ | ; : \' " , < . > / ?',
		format: 'full'
	}
};

const entities: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'"
};

// A browser and a server write different characters of a text as entities.
const withoutEntities = (html: string) =>
	html.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => entities[entity]);

/**
 * Primer's markup with its CSS modules' hashed class names as this port names them, and the direction
 * the port gives it.
 */
export function asPorted(html: string) {
	return withoutEntities(
		html
			.replace(/prc-(?:KeybindingHint|components|Text|src)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
			.replace(/<kbd /g, '<kbd dir="ltr" ')
	);
}

/** The port's markup without Svelte's comments and scoping class. */
export function asDrawn(html: string) {
	return withoutEntities(withoutComments(html).replace(/ svelte-[a-z0-9]+(?=")/g, ''));
}
