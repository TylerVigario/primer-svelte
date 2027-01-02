<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ErrorDialog in
	packages/react/src/TreeView/TreeView.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- a press or Space in it does nothing to the item. Primer's collapses it too, so that Retry hides what it
	  tries again, and Space on Retry only collapses it (primer/react issue 9692).
	- onExpandedChange is called once as it is dismissed, where Primer's is called twice.
-->
<!--
	@component
	Says that the items in a `TreeView.SubTree` couldn't be loaded, and asks whether to try again. It goes in the
	subtree, for as long as its `state` is "error".
-->
<script lang="ts">
	import ConfirmationDialog from '../ConfirmationDialog/ConfirmationDialog.svelte';
	import type { ConfirmationDialogGesture } from '../ConfirmationDialog/types.js';
	import { getItemContext } from './TreeViewContext.js';
	import type { TreeViewErrorDialogProps } from './types.js';

	let { title = 'Error', children, onRetry, onDismiss }: TreeViewErrorDialogProps = $props();

	const item = getItemContext();

	function close(gesture: ConfirmationDialogGesture) {
		if (gesture === 'confirm') return onRetry?.();
		item.setExpanded(false);
		onDismiss?.();
	}

	// After the dialog has given the focus back to what had it, which was most often the item that said that
	// they were loading, and is gone.
	$effect(() => () => item.element?.focus());
</script>

<ConfirmationDialog
	{title}
	onClose={close}
	confirmButtonContent="Retry"
	cancelButtonContent="Dismiss"
	{children}
/>
