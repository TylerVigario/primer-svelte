// @primer/react 38.50.0's type tests (packages/react/src/Label/Label.types.test.tsx), case by case,
// as calls of the port's Label, which svelte-check checks the way it checks a Label drawn in markup.
// Primer's test of a component as `as` isn't ported: the port takes none. Nor is its check that a
// button's click event is a button's: the port types it as any element's.
import Label from './Label.svelte';
import type { LabelProps } from './types.js';

declare const internal: unknown;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;
declare const span: HTMLSpanElement;

export function shouldAcceptCallWithNoProps() {
	return Label(internal, {});
}

export function shouldUseSpanRefByDefault() {
	return Label(internal, { ref: span });
}

export function shouldAcceptButtonProps() {
	return Label(internal, { as: 'button', disabled: true, ref: button });
}

export function shouldRejectIncorrectRef() {
	// @ts-expect-error a button requires a button ref
	return Label(internal, { as: 'button', ref: anchor });
}

// Beyond Primer's tests.

export function shouldTakeAnyElementsNameInItsPropsType(): LabelProps {
	return { as: 'button', ref: button };
}
