<!-- A Label holding a text node, as Primer's tests draw it. -->
<script lang="ts">
	import Label from './Label.svelte';
	import type { LabelProps } from './types.js';

	let { text, ...props }: LabelProps & { text: string } = $props();
</script>

<Label {...props}>{text}</Label>
