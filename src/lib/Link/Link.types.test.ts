// @primer/react 38.50.0's type tests (packages/react/src/Link/__tests__/Link.types.test.tsx), case
// by case, as calls of the port's Link, which svelte-check checks the way it checks a Link drawn in
// markup. Primer's tests of a component as `as` aren't ported: the port takes none.
import type { MouseEventHandler } from 'svelte/elements';
import Link from './Link.svelte';

declare const internal: unknown;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;

export function shouldAcceptCallWithNoProps() {
	return Link(internal, {});
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return Link(internal, { backgroundColor: 'mistyrose' });
}

export function shouldAcceptButtonProps() {
	return Link(internal, {
		as: 'button',
		muted: true,
		disabled: true,
		ref: button,
		onclick: (event) => exactly<ClickOn<HTMLButtonElement>>()(event, true)
	});
}

export function shouldRejectIncorrectRef() {
	// @ts-expect-error a button requires a button ref
	return Link(internal, { as: 'button', ref: anchor });
}

// Beyond Primer's tests.

export function shouldUseAnchorRefByDefault() {
	return Link(internal, { ref: anchor });
}

export function shouldTypeAnAnchorsEventsWhenNoElementIsNamed() {
	return Link(internal, {
		href: '/',
		onclick: (event) => exactly<ClickOn<HTMLAnchorElement>>()(event, true)
	});
}

export function shouldNotAcceptAnAnchorsPropsOnAButton() {
	// @ts-expect-error a button takes no href
	return Link(internal, { as: 'button', href: '/' });
}

// Takes a value, and `true` only if its type is exactly the type named.
function exactly<Expected>() {
	return <Actual>(value: Actual, same: Equal<Actual, Expected>) => {
		void [value, same];
	};
}

type ClickOn<Target extends EventTarget> = Parameters<MouseEventHandler<Target>>[0];

type Equal<X, Y> =
	(<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false;
