<!-- Says what the context `note` has, if there is one. -->
<script lang="ts">
	import { getContext } from 'svelte';

	const note = getContext<string | undefined>('note');
</script>

{note ?? 'without a note'}
