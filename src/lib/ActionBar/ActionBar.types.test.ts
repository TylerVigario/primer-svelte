// What the port's types say of ActionBar, as calls that svelte-check checks the way it checks one drawn in
// markup. @primer/react 38.50.0 has no type tests of it.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { expectTypeOf } from 'vitest';
import { ActionBar } from './index.js';
import type {
	ActionBarButtonProps,
	ActionBarGroupProps,
	ActionBarIconButtonProps,
	ActionBarMenuProps,
	ActionBarProps
} from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;
declare const area: HTMLTextAreaElement | undefined;

export function shouldHaveOneName() {
	return [
		ActionBar(internal, { 'aria-label': 'Formatting', children: words, id: 'bar', class: 'bar' }),
		ActionBar(internal, { 'aria-labelledby': 'name', children: words }),
		// @ts-expect-error a toolbar has a name
		ActionBar(internal, { children: words }),
		// @ts-expect-error it has one or the other
		ActionBar(internal, { 'aria-label': 'Formatting', 'aria-labelledby': 'name' })
	];
}

export function shouldTakeSizesAndGaps() {
	const props: ActionBarProps[] = [
		{ 'aria-label': 'A', size: 'small', gap: 'none', flush: true },
		// @ts-expect-error the sizes are a button's
		{ 'aria-label': 'A', size: 'tiny' },
		// @ts-expect-error a Stack's other gaps aren't a bar's
		{ 'aria-label': 'A', gap: 'normal' },
		// @ts-expect-error it is a toolbar
		{ 'aria-label': 'A', role: 'group' }
	];
	return props;
}

export function shouldTakeWhatItsButtonDoes() {
	return [
		ActionBar.IconButton(internal, {
			icon: words,
			'aria-label': 'Bold',
			description: 'Makes it bold',
			disabled: null,
			onclick: clickedButton
		}),
		ActionBar.IconButton(internal, { icon: words, 'aria-labelledby': 'bold' }),
		// @ts-expect-error a button with an icon has a name
		ActionBar.IconButton(internal, { icon: words }),
		// @ts-expect-error it is always an invisible one
		ActionBar.IconButton(internal, { icon: words, 'aria-label': 'Bold', variant: 'primary' }),
		ActionBar.Button(internal, {
			leadingVisual: words,
			count: 3,
			type: 'submit',
			onclick: clickedButton,
			children: words
		}),
		// @ts-expect-error it is always an invisible one
		ActionBar.Button(internal, { children: words, variant: 'danger' })
	];
}

export function shouldTakeAttributesOfItsAs() {
	return [
		ActionBar.Button(internal, { as: 'a', href: '/help', onclick: clickedAnchor, children: words }),
		ActionBar.IconButton(internal, { as: 'a', href: '/help', icon: words, 'aria-label': 'Help' }),
		// @ts-expect-error a button has no `href`
		ActionBar.Button(internal, { href: '/help', children: words })
	];
}

export function shouldTakeItsItemsAsChildren() {
	return [
		ActionBar.Menu(internal, {
			icon: words,
			overflowIcon: 'none',
			'aria-label': 'Headings',
			returnFocusRef: area,
			children: words
		}),
		// @ts-expect-error its name is also the text of its item, so it can't be another element's
		ActionBar.Menu(internal, { icon: words, 'aria-labelledby': 'headings', children: words }),
		// @ts-expect-error a list of items is Primer's way
		ActionBar.Menu(internal, { icon: words, 'aria-label': 'Headings', items: [{ label: 'One' }] }),
		// @ts-expect-error there is only the one word
		ActionBar.Menu(internal, { icon: words, 'aria-label': 'Headings', overflowIcon: 'some' })
	];
}

export function shouldTakeNothingForADivider() {
	// @ts-expect-error as Primer's
	return [ActionBar.Divider(internal, {}), ActionBar.Divider(internal, { id: 'divider' })];
}

export function shouldBindTheElementItDraws() {
	expectTypeOf<ActionBarProps['ref']>().toEqualTypeOf<HTMLDivElement | null | undefined>();
	expectTypeOf<ActionBarGroupProps['ref']>().toEqualTypeOf<HTMLDivElement | null | undefined>();
	expectTypeOf<ActionBarMenuProps['ref']>().toEqualTypeOf<HTMLButtonElement | null | undefined>();
	expectTypeOf<ActionBarButtonProps['ref']>().toEqualTypeOf<HTMLButtonElement | null | undefined>();
	expectTypeOf<ActionBarButtonProps<'a'>['ref']>().toEqualTypeOf<
		HTMLAnchorElement | null | undefined
	>();
	expectTypeOf<ActionBarIconButtonProps<'a'>['ref']>().toEqualTypeOf<
		HTMLAnchorElement | null | undefined
	>();
}
