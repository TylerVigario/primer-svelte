<!-- The README's example, followed: Primer's themes, BaseStyles at the root, and inside it a
     component and an icon. -->
<script lang="ts">
	import '@primer/primitives/dist/css/functional/themes/light.css';
	import '@primer/primitives/dist/css/functional/themes/dark.css';
	import '@primer/primitives/dist/css/primitives.css';
	import { BaseStyles, VisuallyHidden } from '@tylervigario/primer-svelte';
	import { AlertIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<BaseStyles>
	<AlertIcon size={24} aria-label="Warning" />
	<VisuallyHidden>Read by screen readers</VisuallyHidden>
</BaseStyles>
