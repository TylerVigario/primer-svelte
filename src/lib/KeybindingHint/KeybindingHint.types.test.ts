// Tests of the types of the port's KeybindingHint, which Primer has none of, as calls of it, which
// svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import KeybindingHint from './KeybindingHint.svelte';

declare const internal: ComponentInternals;

export function shouldAcceptItsProps() {
	return KeybindingHint(internal, {
		keys: 'Mod+K',
		format: 'full',
		variant: 'onPrimary',
		size: 'small',
		class: ['mine', { other: true }]
	});
}

export function shouldNeedKeys() {
	// @ts-expect-error keys is required
	return KeybindingHint(internal, {});
}

export function shouldNotAcceptOtherProps() {
	// @ts-expect-error Primer's passes on nothing else
	return KeybindingHint(internal, { keys: 'Mod+K', title: 'Search' });
}
