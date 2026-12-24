<!--
	One component, given `given`, with its ref bound to a getter and setter: `set` is handed each
	element, and the getter gives none back.
-->
<script lang="ts">
	import type { AnyComponent, Ref } from '../testing/AnyComponent.js';

	let {
		component: Part,
		given = {},
		set
	}: {
		component: AnyComponent;
		given?: Record<string, unknown>;
		set: (ref: Ref) => void;
	} = $props();
</script>

<Part bind:ref={() => undefined, set} {...given} />
