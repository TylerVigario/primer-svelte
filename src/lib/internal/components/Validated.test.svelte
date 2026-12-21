<!-- An InputValidation with the text given, and a link after it when asked for. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import InputValidation from './InputValidation.svelte';

	let {
		text = 'Choose a size',
		link = false,
		...props
	}: Omit<ComponentProps<typeof InputValidation>, 'children' | 'id'> & {
		id?: string;
		text?: string;
		link?: boolean;
	} = $props();
</script>

<InputValidation id="message" {...props}>
	{text}{#if link}<a href="#help">Help</a>{/if}
</InputValidation>
