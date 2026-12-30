<!-- A textarea with what a case gives it. -->
<script lang="ts">
	import { Textarea } from './index.js';
	import type { TextareaProps } from './types.js';

	let { own }: { own?: TextareaProps } = $props();
</script>

<div class="around"><Textarea aria-label="Notes" {...own} /></div>
