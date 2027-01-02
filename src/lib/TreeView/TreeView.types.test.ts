// What the port's types say of TreeView, as calls that svelte-check checks the way it checks one drawn in markup.
// @primer/react 38.50.0 has no type tests of it.
import type { ComponentInternals, Snippet } from 'svelte';
import { expectTypeOf } from 'vitest';
import { TreeView } from './index.js';
import type {
	TreeViewItemProps,
	TreeViewProps,
	TreeViewSecondaryAction,
	TreeViewVisualProps
} from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const visual: Snippet<[{ isExpanded: boolean }]>;

export function shouldTakeAttributesOfAList() {
	return [
		TreeView(internal, { 'aria-label': 'Files', class: 'mine', flat: true, truncate: false }),
		// @ts-expect-error it is a tree
		TreeView(internal, { role: 'list' })
	];
}

export function shouldTakeAttributesOfAnItem() {
	const props: TreeViewItemProps = {
		id: 'src',
		title: 'Source',
		'aria-label': 'src',
		'aria-describedby': 'more',
		onclick: (event) => event.currentTarget.value,
		onSelect: (event) => event.preventDefault(),
		onExpandedChange: (isExpanded) => isExpanded,
		expanded: null,
		current: true,
		subTree: words,
		leadingAction: words,
		children: words
	};
	return TreeView.Item(internal, props);
}

export function shouldHaveAnId() {
	// @ts-expect-error the tree knows its items by it
	return TreeView.Item(internal, { children: words });
}

export function shouldTakeAttributesOfItsAs() {
	return [
		TreeView.Item(internal, { id: 'src', as: 'a', href: '/src' }),
		// @ts-expect-error a list item has no href
		TreeView.Item(internal, { id: 'src', href: '/src' })
	];
}

export function shouldNotTakeWhatTheTreeSays() {
	return [
		// @ts-expect-error `current` says so
		TreeView.Item(internal, { id: 'src', 'aria-current': 'true' }),
		// @ts-expect-error `expanded` says so
		TreeView.Item(internal, { id: 'src', 'aria-expanded': true }),
		// @ts-expect-error the tree has one tab stop
		TreeView.Item(internal, { id: 'src', tabindex: 0 })
	];
}

export function shouldHaveRefsOfWhatIsDrawn() {
	expectTypeOf<TreeViewProps['ref']>().toEqualTypeOf<HTMLUListElement | null | undefined>();
	expectTypeOf<TreeViewItemProps['ref']>().toEqualTypeOf<HTMLLIElement | null | undefined>();
	expectTypeOf<TreeViewItemProps<'a'>['ref']>().toEqualTypeOf<
		HTMLAnchorElement | null | undefined
	>();
}

export function shouldNameItsActions() {
	const actions: TreeViewSecondaryAction[] = [
		{ label: 'Add', icon: words, onclick: () => {}, count: '3' },
		// @ts-expect-error a button is named
		{ icon: words, onclick: () => {} }
	];
	return TreeView.Item(internal, { id: 'src', secondaryActions: actions });
}

export function shouldTellAVisualWhetherItsItemIsExpanded() {
	const props: TreeViewVisualProps = { label: 'Folder', children: visual };
	return [
		TreeView.LeadingVisual(internal, props),
		TreeView.TrailingVisual(internal, props),
		// @ts-expect-error what it says is a label's to say
		TreeView.LeadingAction(internal, { label: 'Move', children: visual })
	];
}

export function shouldTakeAStateOfItsItems() {
	return [
		TreeView.SubTree(internal, { state: 'loading', count: 3 }),
		// @ts-expect-error not one of them
		TreeView.SubTree(internal, { state: 'loaded' })
	];
}
