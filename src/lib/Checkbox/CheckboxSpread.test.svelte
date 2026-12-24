<!-- A Checkbox given its props by spread, which its change handler replaces with new ones. -->
<script lang="ts">
	import Checkbox from './Checkbox.svelte';
	import type { CheckboxProps } from './types.js';

	let props: CheckboxProps = $state.raw({ title: 'First' });
</script>

<Checkbox
	aria-label="Box"
	{...props}
	onchange={() => {
		props = { title: 'Changed' };
	}}
/>
