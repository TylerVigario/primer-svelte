<!-- An element with an id Svelte generates, as Primer's test draws one with useId. -->
<script lang="ts">
	let { name }: { name: string } = $props();

	const id = $props.id();
</script>

<div {id} data-name={name}></div>
