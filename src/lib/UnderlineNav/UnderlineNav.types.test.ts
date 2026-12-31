// What the port's types say of UnderlineNav, as calls that svelte-check checks the way it checks one drawn in
// markup. @primer/react 38.50.0 has no type tests of it.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { expectTypeOf } from 'vitest';
import { UnderlineNav } from './index.js';
import type { UnderlineNavItemProps, UnderlineNavProps } from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;

export function shouldAskForALabel() {
	return [
		UnderlineNav(internal, {
			'aria-label': 'Repository',
			children: words,
			id: 'nav',
			class: 'nav'
		}),
		// @ts-expect-error a nav has a name
		UnderlineNav(internal, { children: words })
	];
}

export function shouldTakeABreakpointOrNone() {
	const props: UnderlineNavProps[] = [
		{ 'aria-label': 'A', hideIconsBreakpoint: 'xsmall', variant: 'flush', loadingCounters: true },
		{ 'aria-label': 'A', hideIconsBreakpoint: null },
		// @ts-expect-error the names are Primer's
		{ 'aria-label': 'A', hideIconsBreakpoint: 'tiny' }
	];
	return props;
}

export function shouldTakeAttributesOfALink() {
	const props: UnderlineNavItemProps = {
		href: '/issues',
		target: '_blank',
		'aria-current': 'page',
		counter: 12,
		leadingVisual: words,
		onclick: clickedAnchor,
		onSelect: (event) => event.preventDefault(),
		children: words
	};
	return UnderlineNav.Item(internal, props);
}

export function shouldTakeAttributesOfItsAs() {
	return [
		UnderlineNav.Item(internal, { as: 'button', type: 'button', onclick: clickedButton }),
		// @ts-expect-error a link has no `disabled`
		UnderlineNav.Item(internal, { disabled: true })
	];
}

export function shouldBindTheElementItDraws() {
	expectTypeOf<UnderlineNavProps['ref']>().toEqualTypeOf<HTMLElement | null | undefined>();
	expectTypeOf<UnderlineNavItemProps['ref']>().toEqualTypeOf<
		HTMLAnchorElement | null | undefined
	>();
	expectTypeOf<UnderlineNavItemProps<'button'>['ref']>().toEqualTypeOf<
		HTMLButtonElement | null | undefined
	>();
}

export function shouldNotTakeADeprecatedIcon() {
	expectTypeOf<UnderlineNavItemProps>().not.toHaveProperty('icon');
}
