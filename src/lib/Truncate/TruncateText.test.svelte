<!-- A Truncate holding a text node, as Primer's tests draw it. -->
<script lang="ts">
	import Truncate from './Truncate.svelte';
	import type { TruncateAs, TruncateProps } from './types.js';

	let { text, ...props }: TruncateProps<TruncateAs> & { text?: string } = $props();
</script>

<Truncate {...props}>{text}</Truncate>
