<!-- A ValidationAnimationContainer holding "content", as Primer's tests draw it. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import ValidationAnimationContainer from './ValidationAnimationContainer.svelte';

	let props: Omit<ComponentProps<typeof ValidationAnimationContainer>, 'children'> = $props();
</script>

<ValidationAnimationContainer {...props}>content</ValidationAnimationContainer>
