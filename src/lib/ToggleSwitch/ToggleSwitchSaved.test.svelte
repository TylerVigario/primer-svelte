<!--
	Test page: a switch that is turned on or off once `save` has said that it is saved.
-->
<script lang="ts">
	import ToggleSwitch from './ToggleSwitch.svelte';

	let { save }: { save: () => Promise<boolean> } = $props();

	let isOn = $state(false);
	let isSaving = $state(false);

	async function change(next: boolean | undefined) {
		isSaving = true;
		if (await save()) isOn = next ?? false;
		isSaving = false;
	}
</script>

<span id="label">Images</span>
<ToggleSwitch aria-labelledby="label" bind:checked={() => isOn, change} loading={isSaving} />
