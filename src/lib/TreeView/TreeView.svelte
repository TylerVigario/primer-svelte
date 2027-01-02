<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Root in
	packages/react/src/TreeView/TreeView.tsx and its styles in TreeView.module.css, and
	useTreeRovingTabIndex.ts, useRovingTabIndex.ts and useTypeahead.ts beside it, in github.com/primer/react.

	It leaves out the classes that begin with PRIVATE_, and useTreeItemCache.ts, which the list of items
	is quick enough without.

	It departs from Primer in that:
	- it takes the other attributes of a list, and `ref`.
	- typing finds an item by its text also where it has secondary actions, or a visual with a label. Primer's
	  doesn't find the first, and takes the label for the start of the other's name (primer/react issues
	  9696 and 9697).
	- Space doesn't scroll the page as well (issue 9698).
	- the arrow keys go the other way around in right-to-left text (issue 9699).
	- a control in an item can be given the focus from outside of the tree. Primer's gives it to the current or
	  the first item, and its guidelines have no such controls.
	- its items say what was pressed in one place, here, and not in each of them.
	- its class is TreeViewRootUlStyles, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes its rules one class more specific.
-->
<!--
	@component
	A list of items that have items inside them, such as files in folders, of which each folder can be
	expanded and collapsed.
-->
<script lang="ts">
	import { getAccessibleKeybindingHintString } from '../KeybindingHint/getAccessibleKeybindingHintString.js';
	import { getPlatform } from '../KeybindingHint/platform.js';
	import AriaStatus from '../live-region/AriaStatus.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { setTreeContext, type Tree } from './TreeViewContext.js';
	import type { TreeViewProps } from './types.js';
	import { watchTree } from './watchTree.js';

	let {
		flat,
		truncate = true,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: TreeViewProps = $props();

	let message = $state('');

	const platform = getPlatform();
	const shortcut = `Shift+${platform === 'apple' ? 'Meta' : 'Control'}+U`;

	const tree: Tree = {
		items: new WeakMap(),
		expanded: new Map(),
		shortcutText: `Press (${getAccessibleKeybindingHintString(shortcut, platform)}) for more actions.`,
		announce: (words) => (message = words)
	};
	setTreeContext(tree);
</script>

<VisuallyHidden><AriaStatus announceOnShow>{message}</AriaStatus></VisuallyHidden>
<ul
	bind:this={ref}
	{...rest}
	role="tree"
	data-omit-spacer={flat}
	data-truncate-text={truncate}
	class={[className, 'TreeViewRootUlStyles']}
	{@attach (drawn: HTMLElement) => watchTree(drawn, tree)}
>
	{@render children?.()}
</ul>

<style>
	.TreeViewRootUlStyles {
		padding: 0;
		margin: 0;
		list-style: none;

		/* Inherited by the lines, so that the browser has one value to pass on and not a rule to match for each
		 * of them. Where nothing can hover they are always there, in the color they fall back to. */
		@media (hover: hover) {
			--tree-line-color: transparent;

			&:hover,
			&:focus-within {
				--tree-line-color: var(--borderColor-muted);
			}
		}
	}
</style>
