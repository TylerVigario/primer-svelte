<!-- A Popover as a case of src/testing/PopoverMarkup.ts describes it. -->
<script lang="ts">
	import type { PopoverCase } from '../../testing/PopoverMarkup.js';
	import { Popover } from './index.js';

	let { popover = {}, content = {}, text = 'Hello!' }: PopoverCase = $props();
</script>

{#snippet inside()}{#if content}<Popover.Content {...content}>
			{text}
		</Popover.Content>{/if}{/snippet}

{#if popover}<Popover {...popover}>{@render inside()}</Popover>{:else}{@render inside()}{/if}
