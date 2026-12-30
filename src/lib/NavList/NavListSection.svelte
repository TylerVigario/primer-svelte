<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): hasCurrentNavItem and the contexts of
	ItemWithSubNav in packages/react/src/NavList/NavList.tsx, in github.com/primer/react.

	It departs from Primer in that the items inside it say which of them is the current one, however deep
	they are and whatever component draws them, on the server too. Svelte's server draws a component again
	when one inside it changes a value it has bound, and so `hasCurrent` is one that is bound.
-->
<!--
	@component
	What is around the items inside a NavList.Item.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getSectionContext, setSectionContext } from './NavListContext.svelte.js';

	let {
		hasCurrent = $bindable(),
		onCurrent,
		buttonId,
		subNavId,
		children
	}: {
		/** Whether the current item is inside. Undefined until one says it is. */
		hasCurrent: boolean | undefined;
		/** Called as an item inside comes to be the current one. */
		onCurrent: () => void;
		buttonId: string;
		subNavId: string;
		children: Snippet;
	} = $props();

	const outer = getSectionContext();
	let count = 0;

	setSectionContext({
		depth: (outer.depth ?? 0) + 1,
		get buttonId() {
			return buttonId;
		},
		get subNavId() {
			return subNavId;
		},
		countCurrent() {
			count += 1;
			hasCurrent = true;
			onCurrent();
			const uncount = outer.countCurrent?.();
			return () => {
				count -= 1;
				hasCurrent = count > 0;
				uncount?.();
			};
		}
	});
</script>

{@render children()}
