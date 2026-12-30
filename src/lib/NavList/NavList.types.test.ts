// What the port's types say of NavList, as calls that svelte-check checks the way it checks one drawn in
// markup. @primer/react 38.50.0 has no type tests of it.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { SearchIcon } from '../octicons/index.js';
import { NavList } from './index.js';
import type { NavListGroupItem, NavListItemProps } from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;

export function shouldTakeAttributesOfALink() {
	const props: NavListItemProps = {
		href: '/foods',
		target: '_blank',
		title: 'Foods',
		class: 'item',
		'aria-current': 'page',
		onclick: clickedAnchor,
		leadingVisual: words,
		description: words,
		trailingVisual: words,
		trailingAction: words,
		tooltipText: 'A tip',
		inactiveText: 'Not now',
		children: words
	};
	return NavList.Item(internal, props);
}

export function shouldTakeAttributesOfItsAs() {
	return [
		NavList.Item(internal, { as: 'button', type: 'button', disabled: true }),
		// @ts-expect-error a link has no `disabled`
		NavList.Item(internal, { disabled: true })
	];
}

export function shouldTakeWhetherASectionIsOpen() {
	return NavList.Item(internal, { subNav: words, open: true, defaultOpen: true, children: words });
}

export function shouldNotTakeWhatAnActionListItemDoes() {
	return [
		// @ts-expect-error nothing in a NavList is selected
		NavList.Item(internal, { selected: true }),
		// @ts-expect-error a link has its onclick
		NavList.Item(internal, { onSelect: () => {} })
	];
}

export function shouldKeepAHeadingShallow() {
	return [
		NavList.Heading(internal, { as: 'h3', visuallyHidden: true }),
		// @ts-expect-error an h1 is the page's title
		NavList.Heading(internal, { as: 'h1' }),
		NavList.GroupHeading(internal, { as: 'h4', auxiliaryText: 'fresh' })
	];
}

export function shouldTakeItemsToShow() {
	const items: NavListGroupItem[] = [
		{ text: 'One', href: '/one', leadingVisual: SearchIcon, trailingVisual: '12' },
		{ text: 'Two', 'aria-current': 'page', trailingVisual: SearchIcon },
		{ text: 'Three', trailingAction: { label: 'Pin', icon: SearchIcon, onclick: () => {} } },
		{ text: 'Four', trailingAction: { label: 'Open', as: 'a', href: '/four' } },
		// @ts-expect-error an item has a text
		{ href: '/five' }
	];
	return [
		NavList.GroupExpand(internal, { items, pages: 2, label: 'More', id: 'more' }),
		// @ts-expect-error it has items
		NavList.GroupExpand(internal, {})
	];
}

export function shouldGiveElementsToItsRefs(
	nav: HTMLElement,
	item: HTMLElement,
	list: HTMLUListElement
) {
	return [
		NavList(internal, { ref: nav }),
		NavList.Item(internal, { ref: item }),
		NavList.SubNav(internal, { ref: list, children: words })
	];
}
