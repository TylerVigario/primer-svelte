<!--
	A TextInputWrapper, or with `base` a TextInputBaseWrapper, around the parts `inner` names in
	order: a text input, a textarea, or an icon, a span with Primer's TextInput-icon class around the
	letter given.
-->
<script lang="ts">
	import TextInputBaseWrapper from './TextInputBaseWrapper.svelte';
	import TextInputWrapper from './TextInputWrapper.svelte';
	import type { TextInputWrapperProps } from './types.js';

	let {
		base = false,
		inner = ['input'],
		...props
	}: TextInputWrapperProps & { base?: boolean; inner?: string[] } = $props();
</script>

{#snippet contents()}{#each inner as part, i (i)}{#if part === 'input'}<input
				type="text"
			/>{:else if part === 'textarea'}<textarea></textarea>{:else}<span class="TextInput-icon">
				{part}
			</span>{/if}{/each}{/snippet}

{#if base}<TextInputBaseWrapper {...props}>
		{@render contents()}
	</TextInputBaseWrapper>{:else}<TextInputWrapper {...props}>
		{@render contents()}
	</TextInputWrapper>{/if}
