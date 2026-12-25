// @primer/react 38.50.0's type tests (packages/react/src/BranchName/__tests__/BranchName.types.test.tsx),
// case by case, as calls of the port's BranchName, which svelte-check checks the way it checks one
// drawn in markup.
import type { MouseEventHandler } from 'svelte/elements';
import BranchName from './BranchName.svelte';

declare const internal: unknown;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;

export function shouldAcceptCallWithNoProps() {
	return BranchName(internal, {});
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return BranchName(internal, { backgroundColor: 'thistle' });
}

export function shouldAcceptAs() {
	return BranchName(internal, {
		as: 'button',
		onclick: (event) => exactly<ClickOn<HTMLButtonElement>>()(event, true)
	});
}

export function defaultAsIsAnchor() {
	return BranchName(internal, {
		onclick: (event) => exactly<ClickOn<HTMLAnchorElement>>()(event, true)
	});
}

export function shouldAcceptRef() {
	return BranchName(internal, {
		as: 'button',
		ref: button,
		onclick: (event) => exactly<ClickOn<HTMLButtonElement>>()(event, true)
	});
}

// Beyond Primer's tests.

export function shouldUseAnchorRefByDefault() {
	return BranchName(internal, { ref: anchor });
}

export function shouldRejectIncorrectRef() {
	// @ts-expect-error a button requires a button ref
	return BranchName(internal, { as: 'button', ref: anchor });
}

export function shouldNotAcceptAnAnchorsPropsOnASpan() {
	// @ts-expect-error a span takes no href
	return BranchName(internal, { as: 'span', href: '/' });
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
