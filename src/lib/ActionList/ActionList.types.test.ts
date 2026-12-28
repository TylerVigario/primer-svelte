// @primer/react 38.50.0's type tests of ActionList (packages/react/src/ActionList/ActionList.types.test.tsx),
// as calls of the port's, which svelte-check checks the way it checks one drawn in markup. Those of a
// component as `as` are left out, as it is, and that of an `as` that is one of two elements. The rest is what
// the port's types say.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { ActionList } from './index.js';
import type { ActionListItemProps, ActionListLinkItemProps } from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;
declare const ol: HTMLOListElement;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;

export function shouldAcceptLinkItemAs() {
	return ActionList.LinkItem(internal, {
		as: 'button',
		active: true,
		variant: 'danger',
		size: 'small',
		disabled: true,
		ref: button,
		onclick: clickedButton,
		children: words
	});
}

export function shouldAcceptAllAnchorAttributesInLinkItemProps() {
	const props: ActionListLinkItemProps = {
		href: '/code',
		target: '_blank',
		rel: 'noopener',
		download: 'file.txt',
		title: 'Code',
		class: 'item',
		active: true,
		onclick: clickedAnchor
	};
	return ActionList.LinkItem(internal, props);
}

export function shouldAcceptListAs() {
	return ActionList(internal, { as: 'ol', start: 2, ref: ol });
}

export function shouldRejectButtonRefOnDefaultLinkItem() {
	return [
		ActionList.LinkItem(internal, { ref: anchor }),
		// @ts-expect-error the default element is an anchor
		ActionList.LinkItem(internal, { ref: button })
	];
}

export function shouldTakeSnippetsAsParts() {
	const parts: ActionListItemProps = {
		leadingVisual: words,
		description: words,
		trailingVisual: words,
		trailingAction: words
	};
	return [
		ActionList.Item(internal, parts),
		ActionList.LinkItem(internal, { ...parts, href: '/code' } as ActionListLinkItemProps),
		ActionList.Group(internal, { groupHeading: words, selectionVariant: false }),
		// @ts-expect-error a part is a snippet
		ActionList.Item(internal, { description: 'text' })
	];
}

export function shouldTellOfAnEventEitherWay() {
	return ActionList.Item(internal, {
		onSelect: (event: MouseEvent | KeyboardEvent) => event.preventDefault(),
		selected: true
	});
}

export function shouldLeaveOutWhatPrimerDeprecates() {
	return [
		// @ts-expect-error a group is named by an ActionList.GroupHeading
		ActionList.Group(internal, { title: 'Dairy' }),
		// @ts-expect-error an item's element is its list's to say
		ActionList.Item(internal, { as: 'div' })
	];
}

export function shouldAskForAHeadingsLevel() {
	return [
		ActionList.Heading(internal, { as: 'h2', size: 'small', visuallyHidden: true }),
		// @ts-expect-error a list's heading has a level
		ActionList.Heading(internal, {}),
		// A group's doesn't in a menu.
		ActionList.GroupHeading(internal, { variant: 'filled', auxiliaryText: 'fresh' })
	];
}

export function shouldNameATrailingAction() {
	return [
		ActionList.TrailingAction(internal, { label: 'Pin', loading: true, onclick: clickedButton }),
		ActionList.TrailingAction(internal, { label: 'Pin', as: 'a', href: '/pin', icon: words }),
		ActionList.TrailingAction(internal, { label: 'Pin', type: 'submit', name: 'pin', id: 'pin' }),
		ActionList.TrailingAction(internal, { label: 'Pin', as: 'a', href: '/', target: '_blank' }),
		// @ts-expect-error a link has no attributes of a button's own
		ActionList.TrailingAction(internal, { label: 'Pin', as: 'a', href: '/', formaction: '/pin' }),
		// @ts-expect-error a button has no attributes of a link's own
		ActionList.TrailingAction(internal, { label: 'Pin', target: '_blank' }),
		// @ts-expect-error an action has a label
		ActionList.TrailingAction(internal, { icon: words }),
		// @ts-expect-error a link has an href
		ActionList.TrailingAction(internal, { label: 'Pin', as: 'a' }),
		// @ts-expect-error a link doesn't load
		ActionList.TrailingAction(internal, { label: 'Pin', as: 'a', href: '/pin', loading: true })
	];
}
