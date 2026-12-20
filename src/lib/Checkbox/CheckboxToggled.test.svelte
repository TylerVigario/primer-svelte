<!-- A Checkbox whose checked and indeterminate props its parent changes, as an app passes them. -->
<script lang="ts">
	import Checkbox from './Checkbox.svelte';

	let checked = $state(false);
	let indeterminate = $state(false);
</script>

<Checkbox {checked} {indeterminate} aria-label="Box" />
<button type="button" onclick={() => (checked = !checked)}>Toggle checked</button>
<button type="button" onclick={() => (indeterminate = !indeterminate)}>Toggle indeterminate</button>
