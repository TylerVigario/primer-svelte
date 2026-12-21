<!-- Primer's own hidden text, holding the text given. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import VisuallyHidden from './_VisuallyHidden.svelte';

	let {
		text = 'Hidden',
		...props
	}: Omit<ComponentProps<typeof VisuallyHidden>, 'children'> & { text?: string } = $props();
</script>

<VisuallyHidden {...props}>{text}</VisuallyHidden>
