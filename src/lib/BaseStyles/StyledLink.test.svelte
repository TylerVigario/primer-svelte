<!--
	For BaseStyles.svelte.spec.ts: a link inside BaseStyles that styles itself by element, as a
	component of this port might, which gives its rule the least specificity Svelte's scoping class
	allows.
-->
<script lang="ts">
	import BaseStyles from './BaseStyles.svelte';
</script>

<BaseStyles><a href="#styled">Styled</a></BaseStyles>

<style>
	a {
		color: rgb(0, 128, 0);
		text-decoration: none;
	}
</style>
