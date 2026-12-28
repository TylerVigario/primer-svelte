<!--
	@component
	The labels of a LabelGroup drawn a second time, in its overlay, with nothing around them.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setLabelGroupContext } from './LabelGroupContext.js';

	let { children }: { children?: Snippet } = $props();

	setLabelGroupContext({
		wrapper: undefined,
		truncates: false,
		claimPlace: () => 0,
		isHidden: () => false
	});
</script>

{@render children?.()}
