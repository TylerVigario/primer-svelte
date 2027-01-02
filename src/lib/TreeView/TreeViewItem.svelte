<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Item and LevelIndicatorLines in
	packages/react/src/TreeView/TreeView.tsx and their styles in TreeView.module.css, in
	github.com/primer/react.

	It leaves out drawing an item outside of a TreeView, and the classes that begin with PRIVATE_.

	It departs from Primer in that:
	- what is placed in it is a snippet of its own: `leadingAction`, `leadingVisual`, `trailingVisual` and
	  `subTree`.
	- `expanded` can be bound, and onExpandedChange is called when that changes. Primer's is called for each
	  press and key, also on an item with nothing in it (primer/react issue 9701).
	- it takes the other attributes of its element, and the app's own handlers, which can keep it from acting
	  with preventDefault. Primer's never calls onKeyDown, onFocus and onBlur (issue 9710), nor onClick
	  (pull request 8986), and drops aria-describedby (issue 9155).
	- an item that is a link has the items inside it beside it, which it owns. Primer's has them in the link,
	  and browsers don't keep a link in a link in the HTML of a server.
	- Enter and Space follow a link and select it once. In Primer's, Enter does so twice, which opens and closes
	  it again, and Space doesn't follow it (issues 9693 and 9695).
	- the chevron of a link only expands it. Primer's follows it too (issue 9694).
	- a control in it has its presses and its keys for itself, such as the button of a leading action. In
	  Primer's, they expand or select the item too (issue 9702).
	- Ctrl+Shift+U only runs the actions of the item that has the focus. Primer's also runs those of each item
	  around it (issue 9703).
	- the dialog of its actions closes as one is chosen, which Primer's stays open after (issue 9704),
	  and Space in it doesn't expand the item as well (issue 9705).
	- with an empty list of secondary actions, it has none. Primer's says it has more, and throws as they are
	  asked for (issue 9706).
	- in right-to-left text, the chevron, the lines of its level and the mark of the current item are the other
	  way around (issue 9700).
	- in forced colors, the outline of the focus and the mark of the current item are in Highlight. Primer's are
	  in HighlightText, which is the color of the page in many (issue 9709).
	- its row is indented by the lines of its level, and not by a style of its own, which a Content Security
	  Policy can refuse.
	- its classes are its names in Primer, where Primer's CSS modules give it hashed ones, and Svelte adds its
	  scoping class, which makes its rules one class more specific.
-->
<!--
	@component
	An item of a TreeView. It expands and collapses the items in its `subTree`, and does what its `onSelect`
	says in place of that where it has one, with its chevron still there to expand it.

	```svelte
	<TreeView aria-label="Files">
		<TreeView.Item id="src">
			src
			{#snippet subTree()}
				<TreeView.SubTree>
					<TreeView.Item id="src/app.js" onSelect={() => open('src/app.js')}>app.js</TreeView.Item>
				</TreeView.SubTree>
			{/snippet}
		</TreeView.Item>
	</TreeView>
	```
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'li'">
	import { onDestroy, untrack } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { attachRef } from '../internal/utils/attachRef.js';
	import type { LinkElement } from '../Link/types.js';
	import { ChevronDownIcon, ChevronRightIcon } from '../octicons/index.js';
	import TreeViewActionDialog from './TreeViewActionDialog.svelte';
	import {
		getParentItem,
		getSubTreeContext,
		getTreeContext,
		setItemContext,
		type TreeItem
	} from './TreeViewContext.js';
	import TreeViewTrailingAction from './TreeViewTrailingAction.svelte';
	import type { TreeViewItemProps } from './types.js';

	let {
		as,
		id,
		current = false,
		expanded = $bindable(),
		defaultExpanded,
		onExpandedChange,
		onSelect,
		containIntrinsicSize,
		secondaryActions,
		class: className,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		'aria-describedby': ariaDescribedBy,
		children,
		leadingAction,
		leadingVisual,
		trailingVisual,
		subTree,
		ref = $bindable(),
		...rest
	}: TreeViewItemProps<As> = $props();

	const tree = getTreeContext();
	const parent = getParentItem();
	const group = getSubTreeContext();
	if (group.addItem) onDestroy(group.addItem());

	const uid = $props.id();
	const labelId = `${uid}-label`;
	const actionsId = `${uid}-actions`;
	const level = (parent?.level ?? 0) + 1;

	const tag = $derived((as ?? 'li') as string);
	const actions = $derived(secondaryActions?.length ? secondaryActions : undefined);

	// What it last was, for when the app gives it no `expanded`.
	let lastExpanded = $state(untrack(() => tree.expanded.get(id) ?? defaultExpanded ?? current));
	const isExpandable = $derived(Boolean(subTree) && expanded !== null);
	const isExpanded = $derived(isExpandable && (expanded ?? lastExpanded));

	let element: HTMLElement | null = null;
	let isEmpty = $state(false);
	let isFocused = $state(false);
	let isChoosing = $state(false);

	const label = $derived((ariaLabel as string | null | undefined) || undefined);
	const labelledBy = $derived((ariaLabelledBy as string | null | undefined) || labelId);

	function setExpanded(next: boolean) {
		if (!isExpandable) return;
		lastExpanded = expanded = next;
		tree.expanded.set(id, next);
		onExpandedChange?.(next);
	}

	// Tells what is bound to it that it starts expanded. As it is made and not once it is drawn, as what each of many
	// items writes then takes Svelte as long as all that was written before it.
	$effect.pre(() =>
		untrack(() => {
			if (expanded === undefined && isExpanded) expanded = true;
		})
	);

	const item: TreeItem = {
		get element() {
			return element;
		},
		parent,
		level,
		get isExpanded() {
			return isExpanded;
		},
		get name() {
			if (label) return label;
			const named = ariaLabelledBy
				? labelledBy.split(/\s+/).map((each) => document.getElementById(each))
				: [element?.querySelector('.TreeViewItemContentText')];
			return named.map((each) => each?.textContent.trim() ?? '').join(' ');
		},
		get onSelect() {
			return onSelect;
		},
		get label() {
			return label;
		},
		get labelledBy() {
			return labelledBy;
		},
		leadingVisualId: `${uid}-leading-visual`,
		trailingVisualId: `${uid}-trailing-visual`,
		subTreeId: `${uid}-sub-tree`,
		setExpanded,
		setFocused: (next) => (isFocused = next),
		setEmpty: (next) => (isEmpty = next),
		runActions() {
			if (!actions) return false;
			if (actions.length > 1) isChoosing = true;
			else actions[0].onclick();
			return true;
		}
	};
	setItemContext(item);

	const attachedRef = attachRef<HTMLElement>((drawn) => {
		element = drawn;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- svelte-check needs it.
		ref = drawn as LinkElement<As> | null;
		if (drawn) tree.items.set(drawn, item);
	});

	// Once, as the tree then changes it on the page.
	const tabindex = untrack(() => current) ? 0 : -1;

	const attributes = $derived({
		...rest,
		class: [className, 'TreeViewItem'],
		tabindex,
		id,
		role: 'treeitem',
		'aria-label': label && actions ? `${label}. ${tree.shortcutText}` : label,
		'aria-labelledby': label ? undefined : actions ? `${labelledBy} ${actionsId}` : labelledBy,
		'aria-describedby':
			[
				ariaDescribedBy,
				leadingVisual && item.leadingVisualId,
				trailingVisual && item.trailingVisualId
			]
				.filter(Boolean)
				.join(' ') || undefined,
		'aria-level': level,
		// A collapsed one that is known to have nothing in it isn't said to be collapsed.
		'aria-expanded': isExpandable && (isExpanded || !isEmpty) ? isExpanded : undefined,
		'aria-current': current ? 'true' : undefined,
		'aria-selected': isFocused,
		'data-has-leading-action': leadingAction ? true : undefined,
		'data-loading': group.isLoading ? true : undefined,
		...attachedRef
	} as object);
</script>

{#snippet row()}
	<div
		class="TreeViewItemContainer"
		style:content-visibility={containIntrinsicSize ? 'auto' : undefined}
		style:contain-intrinsic-size={containIntrinsicSize}
	>
		<div class="TreeViewItemSpacer">
			{#each { length: level - 1 }, index (index)}
				<div class="TreeViewItemLevelLine"></div>
			{/each}
		</div>
		{@render leadingAction?.()}
		{#if isExpandable}
			<!-- For the mouse only, as the item itself has the keys that do the same. -->
			<div class="TreeViewItemToggle">
				{#if isExpanded}<ChevronDownIcon size={12} />{:else}<ChevronRightIcon size={12} />{/if}
			</div>
		{/if}
		<div id={labelId} class="TreeViewItemContent">
			{@render leadingVisual?.()}
			<span class="TreeViewItemContentText">{@render children?.()}</span>
			{@render trailingVisual?.()}
		</div>
		{#if actions}
			<TreeViewTrailingAction id={actionsId} {actions} shortcutText={tree.shortcutText} {item} />
		{/if}
	</div>
{/snippet}

{#snippet inside()}
	{@render subTree?.()}
	{#if isChoosing && actions}
		<TreeViewActionDialog {actions} onClose={() => (isChoosing = false)} />
	{/if}
{/snippet}

{#if tag === 'li'}
	<li {...attributes}>
		{@render row()}
		{@render inside()}
	</li>
{:else}
	<!-- Beside it and not in it, as a link can't have links in it. -->
	<li role="none" data-has-leading-action={leadingAction ? true : undefined}>
		<svelte:element this={tag} {...attributes} aria-owns={isExpanded ? item.subTreeId : undefined}>
			{@render row()}
		</svelte:element>
		{@render inside()}
	</li>
{/if}

<style>
	[data-has-leading-action] {
		--has-leading-action: 1;
	}

	.TreeViewItem {
		/* Keeps the current item's indicator in sight, which is 8 pixels beside the row, where an app has the item
		 * contain its painting. The same goes for the row. */
		overflow-clip-margin: var(--base-size-8);
		outline: none;

		&:focus-visible > .TreeViewItemContainer {
			box-shadow: var(--boxShadow-thick) var(--fgColor-accent);

			@media (forced-colors: active) {
				outline: 2px solid Highlight;
				outline-offset: -2px;
			}
		}
	}

	.TreeViewItemContainer {
		--toggle-width: 1rem;
		--min-item-height: 2rem;
		--leading-action-width: calc(var(--has-leading-action, 0) * 1.5rem);

		position: relative;
		display: grid;
		width: 100%;
		overflow-clip-margin: var(--base-size-8);
		font-size: var(--text-body-size-medium);
		color: var(--fgColor-default);
		cursor: pointer;
		border-radius: var(--borderRadius-medium);
		/* The first is as wide as the lines in it. */
		grid-template-columns: auto var(--leading-action-width) var(--toggle-width) 1fr auto;
		grid-template-areas: 'spacer leadingAction toggle content trailingAction';

		&:hover {
			background-color: var(--control-transparent-bgColor-hover);

			@media (forced-colors: active) {
				outline: 2px solid transparent;
				outline-offset: -2px;
			}
		}

		@media (pointer: coarse) {
			--toggle-width: 1.5rem;
			--min-item-height: 2.75rem;
		}
	}

	:global([data-omit-spacer='true']) .TreeViewItemContainer {
		grid-template-columns: 0 0 0 1fr auto;
	}

	.TreeViewItem[data-loading] > .TreeViewItemContainer:hover {
		cursor: default;
		background-color: transparent;

		@media (forced-colors: active) {
			outline: none;
		}
	}

	.TreeViewItem[aria-current='true'] > .TreeViewItemContainer {
		background-color: var(--control-transparent-bgColor-selected);

		/* Current item indicator */
		&::after {
			position: absolute;
			top: calc(50% - var(--base-size-12));
			inset-inline-start: calc(-1 * var(--base-size-8));
			width: 0.25rem;
			height: 1.5rem;
			content: '';
			background-color: var(--fgColor-accent);
			border-radius: var(--borderRadius-medium);

			@media (forced-colors: active) {
				background-color: Highlight;
			}
		}
	}

	.TreeViewItemSpacer {
		display: flex;
		grid-area: spacer;
	}

	.TreeViewItemLevelLine {
		box-sizing: border-box;
		width: calc(var(--toggle-width) / 2);
		height: 100%;
		flex: none;
		border-inline-end: var(--borderWidth-thin) solid;
		border-color: var(--tree-line-color, var(--borderColor-muted));
	}

	:global([data-omit-spacer='true']) .TreeViewItemLevelLine {
		width: 0;
	}

	.TreeViewItemToggle {
		display: flex;
		height: 100%;

		/* The toggle should appear vertically centered for single-line items, but remain at the top for items that wrap
		 * across more lines. */
		padding-top: calc(var(--min-item-height) / 2 - var(--base-size-12) / 2);
		color: var(--fgColor-muted);
		border-start-start-radius: var(--borderRadius-medium);
		border-end-start-radius: var(--borderRadius-medium);
		grid-area: toggle;
		justify-content: center;
		align-items: flex-start;

		&:hover {
			background-color: var(--control-transparent-bgColor-hover);
		}
	}

	/* The chevron of a collapsed item points the way that the text goes. */
	:global([dir='rtl']) .TreeViewItemToggle:not(:global([dir='rtl'] [dir='ltr'] *)) {
		transform: scaleX(-1);
	}

	.TreeViewItemContent {
		display: flex;
		height: 100%;
		padding: 0 var(--base-size-8);

		/* The dynamic top and bottom padding to maintain the minimum item height for single line items */
		padding-block: calc((var(--min-item-height) - var(--custom-line-height, 1.3rem)) / 2);
		line-height: var(--custom-line-height, var(--text-body-lineHeight-medium, 1.4285));
		grid-area: content;
		gap: var(--stack-gap-condensed);
	}

	.TreeViewItemContentText {
		flex: 1 1 auto;
		width: 0;
	}

	:global([data-truncate-text='true']) .TreeViewItemContentText {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:global([data-truncate-text='false']) .TreeViewItemContentText {
		word-break: break-word;
	}
</style>
