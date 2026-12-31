// @primer/react 38.50.0's type tests of Breadcrumbs, as calls that svelte-check checks the way it checks one
// drawn in markup, and what the port's types say beyond them. Those of a component as `as` are left out, as
// that is.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { expectTypeOf } from 'vitest';
import { Breadcrumbs } from './index.js';
import type { BreadcrumbsItemProps, BreadcrumbsProps } from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;

export function shouldAcceptCallWithNoProps() {
	return [Breadcrumbs(internal, {}), Breadcrumbs.Item(internal, {})];
}

export function shouldNotAcceptSystemProps() {
	return [
		// @ts-expect-error system props should not be accepted
		Breadcrumbs(internal, { backgroundColor: 'maroon' }),
		// @ts-expect-error system props should not be accepted
		Breadcrumbs.Item(internal, { backgroundColor: 'fuchsia' })
	];
}

export function shouldTakeAnOverflowAndAVariant() {
	const props: BreadcrumbsProps[] = [
		{ overflow: 'wrap', variant: 'normal', 'aria-label': 'Brotkrumen', children: words },
		{ overflow: 'menu', variant: 'spacious', class: 'crumbs' },
		{ overflow: 'menu-with-root' },
		// @ts-expect-error the names are Primer's
		{ overflow: 'scroll' }
	];
	return props;
}

export function shouldTakeAttributesOfALink() {
	const props: BreadcrumbsItemProps = {
		href: '/teams',
		target: '_blank',
		selected: true,
		onclick: clickedAnchor,
		children: words
	};
	return Breadcrumbs.Item(internal, props);
}

export function shouldTakeAttributesOfItsAs() {
	return [
		Breadcrumbs.Item(internal, { as: 'button', type: 'button', onclick: clickedButton }),
		// @ts-expect-error a link has no `disabled`
		Breadcrumbs.Item(internal, { disabled: true })
	];
}

export function shouldBindTheElementItDraws() {
	expectTypeOf<BreadcrumbsItemProps['ref']>().toEqualTypeOf<HTMLAnchorElement | null | undefined>();
	expectTypeOf<BreadcrumbsItemProps<'button'>['ref']>().toEqualTypeOf<
		HTMLButtonElement | null | undefined
	>();
	// Primer's Breadcrumbs takes none.
	expectTypeOf<BreadcrumbsProps>().not.toHaveProperty('ref');
}
