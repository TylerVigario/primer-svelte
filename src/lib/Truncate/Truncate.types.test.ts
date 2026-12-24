// @primer/react 38.50.0's type tests (packages/react/src/Truncate/Truncate.types.test.tsx), case by
// case, as calls of the port's Truncate, which svelte-check checks the way it checks one drawn in
// markup.
import type { MouseEventHandler } from 'svelte/elements';
import Heading from '../Heading/Heading.svelte';
import Link from '../Link/Link.svelte';
import Truncate from './Truncate.svelte';

declare const internal: unknown;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;
declare const div: HTMLDivElement;

export function shouldAcceptCallWithNoProps() {
	return Truncate(internal, { title: 'Hello' });
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return Truncate(internal, { title: 'Hello', backgroundColor: 'indigo' });
}

export function shouldAcceptIntrinsicElementPropsFromAs() {
	return Truncate(internal, { as: 'a', href: 'https://github.com', title: 'Hello' });
}

export function shouldNotAcceptPropsNotSupportedByAs() {
	// @ts-expect-error `href` is not a valid prop for a div
	return Truncate(internal, { as: 'div', href: 'https://github.com', title: 'Hello' });
}

export function shouldAcceptComponentPropsFromAs() {
	return Truncate(internal, {
		as: Link,
		href: 'https://github.com',
		title: 'Hello',
		maxWidth: 600,
		inline: true,
		muted: true
	});
}

export function shouldNotAcceptUnknownPropsForComponentAs() {
	return Truncate(internal, {
		as: Link,
		href: 'https://github.com',
		title: 'Hello',
		// @ts-expect-error `unknownProp` is not a valid prop for Link
		unknownProp: true
	});
}

export function shouldRequireTitleWithAs() {
	// @ts-expect-error `title` is required
	return Truncate(internal, { as: Link, href: 'https://github.com' });
}

export function shouldInferEventTypesFromAs() {
	return Truncate(internal, {
		as: 'button',
		title: 'Hello',
		onclick: (event) => exactly<ClickOn<HTMLButtonElement>>()(event, true)
	});
}

// Beyond Primer's tests.

export function shouldTakeTheRefOfItsAs() {
	return [
		Truncate(internal, { title: 'Hello', ref: div }),
		Truncate(internal, { as: 'button', title: 'Hello', ref: button }),
		Truncate(internal, { as: Link, title: 'Hello', ref: anchor }),
		// @ts-expect-error a Link requires an anchor ref
		Truncate(internal, { as: Link, title: 'Hello', ref: button })
	];
}

export function shouldTakeNoComponentButLink() {
	// @ts-expect-error a Truncate is drawn as an element or a Link
	return Truncate(internal, { as: Heading, title: 'Hello' });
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
