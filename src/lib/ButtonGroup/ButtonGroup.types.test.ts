// What a ButtonGroup's types take and refuse, as calls of it, which svelte-check checks the way it checks
// one drawn in markup. Primer has no type tests of its ButtonGroup.
import type { ComponentInternals, Snippet } from 'svelte';
import type { KeyboardEventHandler } from 'svelte/elements';
import ButtonGroup from './ButtonGroup.svelte';

declare const internal: ComponentInternals;
declare const buttons: Snippet;
declare const div: HTMLDivElement;
declare const section: HTMLElement;
declare const pressed: KeyboardEventHandler<HTMLDivElement>;

export function takesTheAttributesOfADiv() {
	return ButtonGroup(internal, {
		children: buttons,
		role: 'toolbar',
		'aria-label': 'Views',
		class: 'mine',
		id: 'mine',
		onkeydown: pressed,
		ref: div
	});
}

export function takesAnotherElement() {
	return ButtonGroup(internal, { as: 'section', children: buttons, ref: section });
}

export function refusesTheRefOfAnotherElement() {
	return ButtonGroup(internal, {
		children: buttons,
		// @ts-expect-error a div's ref takes no other element
		ref: section
	});
}

export function refusesAnUnknownProp() {
	return ButtonGroup(internal, {
		children: buttons,
		// @ts-expect-error a ButtonGroup has no size of its own
		size: 'small'
	});
}
