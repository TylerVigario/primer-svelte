<!-- A Portal in a BaseStyles, or beside an element with the default root's id, as Primer's tests have them. -->
<script lang="ts">
	import BaseStyles from '../BaseStyles/BaseStyles.svelte';
	import Portal from './Portal.svelte';

	let { place }: { place: 'BaseStyles' | 'declared' } = $props();
</script>

<div id="renderedRoot">
	{#if place === 'BaseStyles'}
		<BaseStyles>
			<div id="baseStylesRoot"><Portal>123test123</Portal></div>
		</BaseStyles>
	{:else}
		<div id="__primerPortalRoot__"></div>
		<Portal>123test123</Portal>
	{/if}
</div>
