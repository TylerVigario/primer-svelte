<!--
	@component
	Draws a group's validation message as the hidden copy in its legend, as Primer's
	CheckboxOrRadioGroup does from the message's children.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setLegendCopy } from './CheckboxOrRadioGroupContext.js';

	let { children }: { children: Snippet } = $props();

	setLegendCopy();
</script>

{@render children()}
