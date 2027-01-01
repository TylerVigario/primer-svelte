// What the types of ToggleSwitch say, as calls that svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { expectTypeOf } from 'vitest';
import ToggleSwitch from './ToggleSwitch.svelte';
import type { ToggleSwitchProps } from './types.js';

declare const internal: ComponentInternals;

export function shouldNeedAName() {
	return [
		ToggleSwitch(internal, { 'aria-labelledby': 'label' }),
		// @ts-expect-error it has to have a name
		ToggleSwitch(internal, {})
	];
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return ToggleSwitch(internal, { 'aria-labelledby': 'label', backgroundColor: 'maroon' });
}

export function shouldTakePrimersProps() {
	const named = { 'aria-labelledby': 'label' };
	const props: ToggleSwitchProps[] = [
		{ ...named, 'aria-describedby': 'caption', defaultChecked: true, size: 'small', id: 'mine' },
		{ ...named, checked: true, disabled: true, loading: false, loadingLabel: 'Saving' },
		{ ...named, loadingLabelDelay: 0, buttonType: 'submit', statusLabelPosition: 'end' },
		{ ...named, buttonLabelOn: 'Shown', buttonLabelOff: 'Hidden', class: ['mine'] },
		// @ts-expect-error the sizes are Primer's
		{ ...named, size: 'large' },
		// @ts-expect-error it has no content of its own to give a button's other type
		{ ...named, buttonType: 'menu' }
	];
	return props;
}

export function shouldTypeItsHandlers() {
	expectTypeOf<ToggleSwitchProps['onchange']>().toEqualTypeOf<
		((checked: boolean) => void) | undefined
	>();
	expectTypeOf<ToggleSwitchProps['onclick']>().toEqualTypeOf<
		MouseEventHandler<HTMLButtonElement> | undefined
	>();
	expectTypeOf<ToggleSwitchProps['ref']>().toEqualTypeOf<HTMLButtonElement | null | undefined>();
}
