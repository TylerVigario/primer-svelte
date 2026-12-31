<!--
	Test page: breadcrumbs in a dialog that is open.
-->
<script lang="ts">
	import { Dialog } from '../Dialog/index.js';
	import { Breadcrumbs } from './index.js';

	let { names, onClose = () => {} }: { names: string[]; onClose?: () => void } = $props();
	const overflow = $derived(names.length > 3 ? 'menu' : 'menu-with-root');
</script>

<Dialog title="Move" width="medium" {onClose}>
	<Breadcrumbs {overflow}>
		{#each names as name (name)}
			<Breadcrumbs.Item href="#{name}">{name}</Breadcrumbs.Item>
		{/each}
	</Breadcrumbs>
</Dialog>
