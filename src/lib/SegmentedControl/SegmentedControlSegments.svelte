<!--
	Not in Primer's, whose SegmentedControl reads its children itself, which a Svelte component can't. Svelte's
	server draws a component again when one inside it changes a value it has bound, and so it draws a
	SegmentedControl once more with the parts it has.
-->
<!--
	@component
	The segments of a SegmentedControl, which it tells the control of.
-->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import {
		setSegmentedControlContext,
		type SegmentedControlPart,
		type SegmentedControlParts
	} from './SegmentedControlContext.js';

	let {
		first = $bindable(),
		parts,
		children
	}: {
		/** The parts as they are first drawn. Undefined until then. */
		first: SegmentedControlPart[] | undefined;
		parts: SegmentedControlParts;
		children: Snippet | undefined;
	} = $props();

	// Not state, as it is only for the first draw, of which the server's is one.
	let claimed: SegmentedControlPart[] | undefined = [];
	onMount(() => (claimed = undefined));

	setSegmentedControlContext({
		get parts() {
			return parts;
		},
		claimPlace(part) {
			if (!claimed) return -1;
			first = claimed = [...claimed, part];
			return claimed.length - 1;
		}
	});
</script>

{@render children?.()}
