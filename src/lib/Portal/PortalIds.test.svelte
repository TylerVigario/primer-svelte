<!-- Generated ids before, in and after a Portal, as Primer's test draws them. -->
<script lang="ts">
	import Portal from './Portal.svelte';
	import PortalId from './PortalId.test.svelte';
</script>

<PortalId name="before" />
<Portal><PortalId name="portal" /></Portal>
<PortalId name="after" />
