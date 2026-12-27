<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): KeybindingHint.tsx, and Sequence, Chord
	and Key in components, in packages/react/src/KeybindingHint, with KeybindingHint.module.css and
	Chord.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- its keys are in the same order in right-to-left text. Primer's are then in reverse, with K before
	  Control.
	- it draws the elements that Primer has Text draw, with Text's class and data-component, so that its
	  stylesheet reaches them: Svelte drops a rule for an element another component draws.
	- its classes are KeybindingHint, Chord, ChordNormal, ChordOnEmphasis, ChordOnPrimary and ChordSmall,
	  where Primer's CSS modules give them hashed names, and Svelte adds its scoping class, which makes
	  each rule one class more specific.
-->
<!--
	@component
	The keys of a keyboard shortcut, as they are named on the platform it is seen on. Screen readers
	read the names of the keys, not their symbols.
-->
<script lang="ts">
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { splitChord, splitSequence } from './chords.js';
	import { accessibleKeyName, condensedKeyName, fullKeyName } from './keyNames.js';
	import { getPlatform } from './platform.js';
	import type { KeybindingHintProps } from './types.js';

	let {
		keys,
		format = 'condensed',
		variant = 'normal',
		size = 'normal',
		class: className
	}: KeybindingHintProps = $props();

	// Svelte drops the space an element starts or ends with, unless an expression holds it.
	const space = ' ';
	const plus = ' + ';

	const platform = getPlatform();
	const keyName = $derived(format === 'condensed' ? condensedKeyName : fullKeyName);
</script>

<!-- No whitespace but where Primer has it. The spaces between keys are for screen readers. -->
<!-- prettier-ignore -->
<kbd
	dir="ltr"
	class={[className, 'KeybindingHint', 'Text']}
	data-testid="keybinding-hint"
	data-component="KeybindingHint"
>{#each splitSequence(keys) as chord, index (index)}{#if index > 0}<VisuallyHidden>then</VisuallyHidden>{space}{/if}<span
	data-kbd-chord="true"
	class={[
		'Chord',
		{
			ChordNormal: variant === 'normal',
			ChordOnEmphasis: variant === 'onEmphasis',
			ChordOnPrimary: variant === 'onPrimary',
			ChordSmall: size === 'small'
		},
		'Text'
	]}
	data-component="Text"
>{#each splitChord(chord, platform) as key, index (index)}{#if index > 0 && format === 'full'}<span aria-hidden="true">{plus}</span>{:else}{space}{/if}<VisuallyHidden>{accessibleKeyName(key, platform)}</VisuallyHidden><span aria-hidden="true">{keyName(key, platform)}</span>{/each}</span>{/each}</kbd>

<style>
	.KeybindingHint {
		position: relative;
		padding: 0;
		overflow: visible;
		font-family: inherit;
		font-size: inherit;
		line-height: unset;
		color: inherit;
		white-space: nowrap;
		vertical-align: baseline;
		background: none;
		border: none;
		box-shadow: none;
	}

	.Chord {
		display: inline-flex;
		border: var(--borderWidth-thin) solid;
		font-weight: var(--base-text-weight-normal);
		gap: 0.5ch;
		box-shadow: none;
		vertical-align: baseline;
		overflow: hidden;
		justify-content: center;
		border-radius: var(--borderRadius-default);
		font-size: var(--text-body-size-small);
		padding: var(--base-size-4);
		line-height: 10px;
	}

	.ChordNormal {
		background: var(--bgColor-transparent);
		color: var(--fgColor-muted);
		border-color: var(--borderColor-default);
	}

	.ChordOnEmphasis {
		background: var(--counter-bgColor-emphasis);
		color: var(--fgColor-onEmphasis);
		border-color: transparent;
	}

	.ChordOnPrimary {
		background: var(--button-primary-bgColor-active);
		color: var(--fgColor-onEmphasis);
		border-color: transparent;
	}

	.ChordSmall {
		border-radius: var(--borderRadius-small);
		font-size: 11px;
		padding: var(--base-size-2);
		line-height: var(--base-size-8);
		min-width: var(--base-size-16);
	}

	.ChordNormal:not(.ChordSmall) {
		border-radius: var(--borderRadius-medium);
		font-size: var(--text-body-size-small, 0.75rem);
		padding: var(--base-size-4);
		line-height: 10px;
		min-width: var(--base-size-20);
	}
</style>
